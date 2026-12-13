package com.noble.shop.controller;

import com.noble.shop.model.*;
import com.noble.shop.service.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
import java.time.LocalDateTime;
import java.nio.charset.StandardCharsets;
import java.util.regex.*;
import java.util.stream.Collectors;

@Controller
public class BuyerHubController {
    private final JdbcTemplate db;
    private final BuyerLibrary library;
    private final ProductService products;
    private final OrderService orders;
    public BuyerHubController(JdbcTemplate db, BuyerLibrary library, ProductService products, OrderService orders) {
        this.db=db; this.library=library; this.products=products; this.orders=orders;
        db.execute("""
          CREATE TABLE IF NOT EXISTS nb_addresses (
            id BIGINT AUTO_INCREMENT PRIMARY KEY, buyer_id BIGINT NOT NULL, label VARCHAR(60) NOT NULL,
            recipient VARCHAR(255) NOT NULL, phone VARCHAR(255) NOT NULL, street VARCHAR(255) NOT NULL,
            city VARCHAR(255) NOT NULL, region VARCHAR(255) NOT NULL, postcode VARCHAR(255) NOT NULL,
            country VARCHAR(255) NOT NULL, preferred INT NOT NULL DEFAULT 0, INDEX addr_owner (buyer_id))
          """);
        db.execute("""
          CREATE TABLE IF NOT EXISTS nb_purchase_lists (
            id BIGINT AUTO_INCREMENT PRIMARY KEY, buyer_id BIGINT NOT NULL, title VARCHAR(90) NOT NULL,
            item_lines TEXT NOT NULL, revision INT NOT NULL DEFAULT 1,
            modified DATETIME NOT NULL, INDEX list_owner (buyer_id))
          """);
        db.execute("""
          CREATE TABLE IF NOT EXISTS nb_service_cases (
            id BIGINT AUTO_INCREMENT PRIMARY KEY, buyer_id BIGINT NOT NULL, order_id BIGINT NOT NULL,
            reason VARCHAR(60) NOT NULL, body TEXT NOT NULL, state VARCHAR(30) NOT NULL,
            created DATETIME NOT NULL, INDEX case_owner (buyer_id))
          """);
        db.execute("""
          CREATE TABLE IF NOT EXISTS nb_buyer_comments (
            id BIGINT AUTO_INCREMENT PRIMARY KEY, kind VARCHAR(15) NOT NULL, ref_id BIGINT NOT NULL,
            buyer_id BIGINT NOT NULL, staff INT NOT NULL, body TEXT NOT NULL, created DATETIME NOT NULL,
            INDEX msg_lookup (buyer_id,kind,ref_id))
          """);
        db.execute("""
          CREATE TABLE IF NOT EXISTS nb_buyer_reads (
            buyer_id BIGINT NOT NULL, notice VARCHAR(45) NOT NULL, PRIMARY KEY (buyer_id,notice))
          """);
    }

    private long uid(Authentication a){return library.owner(a).getId();}
    private static void check(boolean ok){if(!ok)throw new ResponseStatusException(HttpStatus.BAD_REQUEST);}
    private static void owned(boolean ok){if(!ok)throw new ResponseStatusException(HttpStatus.NOT_FOUND);}
    private static String val(Object s){return Objects.toString(s,"");}
    private static String clean(String s,int max){
        String t=val(s).strip();check(!t.isEmpty() && t.length()<=max);return t;
    }
    private static Map<String,Object> row(Object... args){
        Map<String,Object> result=new LinkedHashMap<>();
        for(int i=0;i<args.length;i+=2)result.put((String)args[i],args[i+1]);
        return result;
    }
    private void lockBuyer(long u){db.queryForObject("select id from users where id=? for update",Long.class,u);}
    @GetMapping({"/account/lists","/account/tracking","/account/notifications","/account/service"})
    public String page(Authentication a,Model m){
        m.addAttribute("user",library.owner(a));m.addAttribute("robots","noindex,nofollow");return "account/hub";
    }
    public int pendingCount(){
        return db.queryForObject("""
          SELECT COUNT(*) FROM (
            SELECT i.buyer_id AS buyer, 'quote' AS typ,i.item_id AS ref,
                CASE WHEN c.status='NEW' THEN 1 ELSE 0 END AS initial_wait
            FROM nuobo_buyer_items i JOIN contact_messages c ON c.id=i.item_id WHERE i.item_kind='MESSAGE'
            UNION ALL
            SELECT s.buyer_id,'service',s.id,CASE WHEN s.state='OPEN' THEN 1 ELSE 0 END
            FROM nb_service_cases s JOIN orders o ON o.id=s.order_id AND o.user_id=s.buyer_id
          ) x WHERE COALESCE((SELECT 1-m.staff FROM nb_buyer_comments m
             WHERE m.buyer_id=x.buyer AND m.kind=x.typ AND m.ref_id=x.ref ORDER BY m.id DESC LIMIT 1),x.initial_wait)=1
          """,Integer.class);
    }
    @GetMapping("/admin/buyer-care")
    public String care(){return "admin/buyer-care";}

    private List<Map<String,Object>> stored(long u){
        return db.query("SELECT * FROM nb_addresses WHERE buyer_id=? ORDER BY preferred DESC,id DESC",(r,n)->
            row("id",r.getLong("id"),"label",r.getString("label"),"name",r.getString("recipient"),"phone",r.getString("phone"),
                "address",r.getString("street"),"city",r.getString("city"),"state",r.getString("region"),
                "zip",r.getString("postcode"),"country",r.getString("country"),"main",r.getInt("preferred")==1),u);
    }
    private List<Map<String,Object>> addresses(User u){
        var list=stored(u.getId());
        if(list.isEmpty()&&!val(u.getShippingAddress()).isBlank()){
            list.add(row("id",0L,"label","Shipping","name",u.getName(),"phone",u.getPhone(),"address",u.getShippingAddress(),
                "city",u.getShippingCity(),"state",u.getShippingState(),"zip",u.getShippingZip(),"country",u.getShippingCountry(),"main",true));
        }
        return list;
    }
    @GetMapping("/account/hub/addresses") @ResponseBody
    public Object addressBook(Authentication a){return addresses(library.owner(a));}
    private void insert(long u,Map<String,?> p,boolean main){
        db.update("INSERT INTO nb_addresses(buyer_id,label,recipient,phone,street,city,region,postcode,country,preferred) VALUES(?,?,?,?,?,?,?,?,?,?)",
            u,p.get("label"),val(p.get("name")),val(p.get("phone")),p.get("address"),val(p.get("city")),val(p.get("state")),val(p.get("zip")),val(p.get("country")),main?1:0);
    }
    @PostMapping("/account/hub/address") @ResponseBody @Transactional
    public Object address(Authentication a,@RequestParam String action,@RequestParam(defaultValue="-1") long id,@RequestParam Map<String,String> p){
        User user=library.owner(a);long u=user.getId();lockBuyer(u);
        var before=addresses(user);
        if(id!=-1)owned(before.stream().anyMatch(b->Objects.equals(b.get("id"),id)));
        if(!before.isEmpty()&&Objects.equals(before.get(0).get("id"),0L)&&id!=0)insert(u,before.get(0),true);
        if(action.equals("save")){
            for(String key:List.of("label","name","phone","address","city","country"))clean(p.get(key),key.equals("label")?60:255);
            check(val(p.get("state")).length()<=255&&val(p.get("zip")).length()<=255);
            if(id<=0){
                check(before.size()<100);insert(u,p,before.isEmpty()||id==0);
            }else db.update("UPDATE nb_addresses SET label=?,recipient=?,phone=?,street=?,city=?,region=?,postcode=?,country=? WHERE buyer_id=? AND id=?",
                p.get("label"),p.get("name"),p.get("phone"),p.get("address"),p.get("city"),val(p.get("state")),val(p.get("zip")),p.get("country"),u,id);
        }else if(action.equals("default")){
            check(id>0);db.update("UPDATE nb_addresses SET preferred=CASE WHEN id=? THEN 1 ELSE 0 END WHERE buyer_id=?",id,u);
        }else if(action.equals("delete")){
            check(id>=0);db.update("DELETE FROM nb_addresses WHERE buyer_id=? AND id=?",u,id);
        }else check(false);
        var result=stored(u);
        Map<String,Object> d=result.isEmpty()?Map.of():result.get(0);
        if(!d.isEmpty()&&!Boolean.TRUE.equals(d.get("main"))){
            db.update("UPDATE nb_addresses SET preferred=1 WHERE buyer_id=? AND id=?",u,d.get("id"));d.put("main",true);
        }
        db.update("UPDATE users SET shipping_address=?,shipping_city=?,shipping_state=?,shipping_zip=?,shipping_country=? WHERE id=?",
            d.get("address"),d.get("city"),d.get("state"),d.get("zip"),d.get("country"),u);
        return result;
    }

    @GetMapping("/account/hub/catalog") @ResponseBody
    public Object catalog(Authentication a){
        uid(a);
        return products.getAllPublished().stream().map(p->row("id",p.getId(),"name",p.getNameEn(),"model",p.getModel(),
            "category",p.getCategory().name().equals("CHRISTMAS")?"Christmas":"Halloween","size",val(p.getSizeInfo()),
            "image",p.getId()<=355?"/images/nuobo-v2/products/"+p.getId()+".webp":
                (p.getImages().isEmpty()?"/images/placeholder.svg":p.getImages().get(0).getImagePath()))).toList();
    }
    @GetMapping("/account/hub/lists") @ResponseBody
    public Object lists(Authentication a){
        long u=uid(a);
        return row("saved",library.favorites(u),"lists",db.query("SELECT * FROM nb_purchase_lists WHERE buyer_id=? ORDER BY modified DESC,id DESC",
            (r,n)->row("id",r.getLong("id"),"title",r.getString("title"),"lines",r.getString("item_lines"),"revision",r.getInt("revision")),u));
    }
    @PostMapping("/account/hub/list") @ResponseBody @Transactional
    public Object saveList(Authentication a,@RequestParam(defaultValue="0") long id,@RequestParam(defaultValue="0") int revision,
                     @RequestParam(defaultValue="") String title,@RequestParam(defaultValue="") String lines,@RequestParam(defaultValue="false") boolean remove){
        long u=uid(a);lockBuyer(u);
        if(id!=0){
            Integer rev=db.query("SELECT revision FROM nb_purchase_lists WHERE buyer_id=? AND id=?",(r,n)->r.getInt(1),u,id).stream().findFirst().orElse(null);
            owned(rev!=null);if(rev!=revision)throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
        if(remove){check(id>0);db.update("DELETE FROM nb_purchase_lists WHERE buyer_id=? AND id=?",u,id);}
        else{
            String name=clean(title,90);check(lines.length()<15000);
            Set<Long> published=products.getAllPublished().stream().map(Product::getId).collect(Collectors.toSet()),seen=new HashSet<>();
            for(String line:lines.split(",",-1)){
                check(line.matches("[1-9][0-9]{0,16}:[1-9][0-9]{0,5}"));
                String[] parts=line.split(":");long p=Long.parseLong(parts[0]);
                check(published.contains(p)&&seen.add(p)&&Integer.parseInt(parts[1])<=100000);
            }
            check(seen.size()<=500);
            if(id==0)db.update("INSERT INTO nb_purchase_lists(buyer_id,title,item_lines,modified) VALUES(?,?,?,CURRENT_TIMESTAMP)",u,name,lines);
            else db.update("UPDATE nb_purchase_lists SET title=?,item_lines=?,modified=CURRENT_TIMESTAMP,revision=revision+1 WHERE buyer_id=? AND id=?",name,lines,u,id);
        }
        return lists(a);
    }

    private static final Pattern QUANTITY=Pattern.compile("\\| Qty: ([0-9]+) \\| https://nuobo\\.store/product/([0-9]+)");
    private static String extract(String body,long product,int qty){
        if(product>0)return product+":"+Math.max(1,qty);
        if(!body.startsWith("Selected products:"))return "";
        Matcher matcher=QUANTITY.matcher(body.split("\n\n",2)[0]);
        List<String> parts=new ArrayList<>();
        while(matcher.find())parts.add(matcher.group(2)+":"+matcher.group(1));
        return String.join(",",parts);
    }
    private static String stamp(java.sql.Timestamp d){return d==null?"":d.toLocalDateTime().toString().replace('T',' ').substring(0,16);}
    private List<Map<String,Object>> threads(Long owner){
        Object[] args=owner==null?new Object[]{}:new Object[]{owner};
        String where=owner==null?"":" AND i.buyer_id=?";
        var all=db.query("""
           SELECT i.buyer_id,u.name,c.id,c.created_at,c.status,c.product_model,c.message,c.product_id,c.inquiry_quantity
           FROM nuobo_buyer_items i JOIN contact_messages c ON c.id=i.item_id JOIN users u ON u.id=i.buyer_id
           WHERE i.item_kind='MESSAGE'
           """+where,(r,n)->row("owner",r.getLong(1),"customer",r.getString(2),"id",r.getLong(3),"kind","quote","date",stamp(r.getTimestamp(4)),
             "state",r.getString(5),"title",val(r.getString(6)),"body",r.getString(7),"lines",extract(r.getString(7),r.getLong(8),r.getInt(9))),args);
        all.addAll(db.query("""
           SELECT i.buyer_id,u.name,i.id,i.created,i.state,i.reason,i.body,o.order_no,i.order_id
           FROM nb_service_cases i JOIN users u ON u.id=i.buyer_id JOIN orders o ON o.id=i.order_id AND o.user_id=i.buyer_id WHERE 1=1
           """+where,(r,n)->row("owner",r.getLong(1),"customer",r.getString(2),"id",r.getLong(3),"kind","service","date",stamp(r.getTimestamp(4)),
             "state",r.getString(5),"title",r.getString(6),"body",r.getString(7),"order",r.getString(8),"orderId",r.getLong(9)),args));
        Map<String,List<Map<String,Object>>> comments=new HashMap<>();
        db.query("SELECT i.* FROM nb_buyer_comments i WHERE 1=1 "+where+" ORDER BY id",r->{
            String k=r.getLong("buyer_id")+":"+r.getString("kind")+":"+r.getLong("ref_id");
            comments.computeIfAbsent(k,key->new ArrayList<>()).add(row("id",r.getLong("id"),"staff",r.getInt("staff")==1,
              "text",r.getString("body"),"date",stamp(r.getTimestamp("created"))));
        },args);
        for(var t:all){
            String k=t.get("owner")+":"+t.get("kind")+":"+t.get("id");
            var posts=comments.getOrDefault(k,List.of());
            t.put("posts",posts);
            var last=posts.isEmpty()?null:posts.get(posts.size()-1);
            t.put("waiting",last==null?Set.of("NEW","OPEN").contains(val(t.get("state"))):!Boolean.TRUE.equals(last.get("staff")));
            t.put("updated",last==null?t.get("date"):last.get("date"));
        }
        all.sort(Comparator.comparing((Map<String,Object> t)->val(t.get("updated"))).thenComparingLong(t->(Long)t.get("id")).reversed());
        return all;
    }
    private List<Map<String,Object>> shipments(long u){
        Map<Long,List<String>> lines=new HashMap<>();
        db.query("SELECT i.order_id,i.product_id,i.quantity FROM order_items i JOIN orders o ON o.id=i.order_id WHERE o.user_id=?",r->{
            lines.computeIfAbsent(r.getLong(1),k->new ArrayList<>()).add(r.getLong(2)+":"+r.getInt(3));
        },u);
        return db.query("SELECT * FROM orders WHERE user_id=? ORDER BY id DESC",(r,n)->{
            String updated=stamp(r.getTimestamp("created_at"));
            for(String key:List.of("paid_at","shipped_at","delivered_at","cancelled_at")){
                String v=stamp(r.getTimestamp(key));if(v.compareTo(updated)>0)updated=v;
            }
            return row("id",r.getLong("id"),"kind","order","title",r.getString("order_no"),"state",r.getString("status"),
              "carrier",val(r.getString("tracking_company")),"tracking",val(r.getString("tracking_number")),
              "lines",String.join(",",lines.getOrDefault(r.getLong("id"),List.of())),"updated",updated,
              "date",stamp(r.getTimestamp("created_at")),"paid",stamp(r.getTimestamp("paid_at")),
              "shipped",stamp(r.getTimestamp("shipped_at")),"delivered",stamp(r.getTimestamp("delivered_at")),"cancelled",stamp(r.getTimestamp("cancelled_at")));
        },u);
    }
    private List<Map<String,Object>> feed(long u){
        var result=threads(u);result.addAll(shipments(u));
        var read=new HashSet<>(db.queryForList("SELECT notice FROM nb_buyer_reads WHERE buyer_id=?",String.class,u));
        for(var item:result){
            String signature=item.get("kind")+":"+item.get("id")+":"+item.get("state")+":"+item.get("tracking")+":"+item.get("carrier");
            if(item.get("posts") instanceof List<?> posts)for(Object obj:posts){
                if(obj instanceof Map<?,?> msg && Boolean.TRUE.equals(msg.get("staff")))signature+=":"+msg.get("id");
            }
            String token=UUID.nameUUIDFromBytes(signature.getBytes(StandardCharsets.UTF_8)).toString();
            item.put("notice",token);item.put("read",read.contains(token));
        }
        result.sort(Comparator.comparing((Map<String,Object> t)->val(t.get("updated"))).reversed());
        return result;
    }
    @GetMapping("/account/hub/feed") @ResponseBody
    public Object getFeed(Authentication a){return feed(uid(a));}
    @PostMapping("/account/hub/read") @ResponseBody
    public Object mark(Authentication a,@RequestParam String key){
        long u=uid(a);var events=feed(u);
        for(var item:events)if(!Boolean.TRUE.equals(item.get("read"))&&(key.equals("all")||key.equals(item.get("notice")))){
            db.update("INSERT IGNORE INTO nb_buyer_reads(buyer_id,notice) VALUES(?,?)",u,item.get("notice"));
            item.put("read",true);
        }
        return events;
    }
    @PostMapping("/account/hub/service") @ResponseBody @Transactional
    public Object create(Authentication a,@RequestParam long orderId,@RequestParam String reason,@RequestParam String text){
        long u=uid(a);
        check(List.of("Delivery issue","Damaged item","Missing items","Return request","Product help","Other").contains(reason));
        owned(db.queryForObject("SELECT COUNT(*) FROM orders WHERE id=? AND user_id=?",Integer.class,orderId,u)==1);
        db.update("INSERT INTO nb_service_cases(buyer_id,order_id,reason,body,state,created) VALUES(?,?,?,?,'OPEN',CURRENT_TIMESTAMP)",u,orderId,reason,clean(text,4000));
        return feed(u);
    }

    private long threadOwner(String kind,long id){
        check(kind.equals("service")||kind.equals("quote"));
        String sql=kind.equals("service")?
         "SELECT s.buyer_id FROM nb_service_cases s JOIN orders o ON o.id=s.order_id AND o.user_id=s.buyer_id WHERE s.id=? FOR UPDATE":
         "SELECT i.buyer_id FROM nuobo_buyer_items i JOIN contact_messages m ON m.id=i.item_id WHERE i.item_kind='MESSAGE' AND i.item_id=? FOR UPDATE";
        List<Long> ids=db.queryForList(sql,Long.class,id);owned(ids.size()==1);return ids.get(0);
    }
    private void add(long u,String kind,long id,String text,boolean staff,String state){
        if(kind.equals("service")){
            check(Set.of("OPEN","IN_PROGRESS","RESOLVED","CLOSED").contains(state));
            db.update("UPDATE nb_service_cases SET state=? WHERE buyer_id=? AND id=?",state,u,id);
        }else if(staff){
            check(Set.of("NEW","CONTACTED","QUOTED","WON","LOST").contains(state));
            db.update("UPDATE contact_messages SET status=?,is_read=1 WHERE id=?",state,id);
        }else{
            db.update("UPDATE contact_messages SET is_read=0 WHERE id=?",id);
        }
        db.update("INSERT INTO nb_buyer_comments(buyer_id,kind,ref_id,staff,body,created) VALUES(?,?,?,?,?,CURRENT_TIMESTAMP)",u,kind,id,staff?1:0,clean(text,4000));
    }
    @PostMapping("/account/hub/reply") @ResponseBody @Transactional
    public Object ask(Authentication a,@RequestParam String kind,@RequestParam long id,@RequestParam String text){
        long u=uid(a);owned(threadOwner(kind,id)==u);add(u,kind,id,text,false,"OPEN");return feed(u);
    }
    // Both admin routes are covered by the site's ADMIN security matcher.
    @GetMapping("/admin/buyer-care/threads") @ResponseBody
    public Object inbox(){return threads(null);}
    @PostMapping("/admin/buyer-care/reply") @ResponseBody @Transactional
    public Object reply(@RequestParam String kind,@RequestParam long id,@RequestParam String text,@RequestParam String state){
        long u=threadOwner(kind,id);add(u,kind,id,text,true,state);
        return threads(null);
    }
}
