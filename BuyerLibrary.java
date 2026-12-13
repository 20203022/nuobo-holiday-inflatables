package com.noble.shop.service;

import com.noble.shop.model.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class BuyerLibrary {
    private final JdbcTemplate db;
    private final UserService users;

    public BuyerLibrary(JdbcTemplate db, UserService users) {
        this.db = db;
        this.users = users;
        db.execute("""
            CREATE TABLE IF NOT EXISTS nuobo_buyer_items (
              buyer_id BIGINT NOT NULL, item_kind VARCHAR(12) NOT NULL, item_id BIGINT NOT NULL,
              saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
              PRIMARY KEY (buyer_id, item_kind, item_id)
            )
            """);
    }

    public User owner(Authentication auth) {
        return users.findByEmail(auth.getName()).orElseThrow();
    }

    // Called in the submission transaction, never infer ownership from form input.
    public void record(Long messageId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !(auth instanceof AnonymousAuthenticationToken)) {
            users.findByEmail(auth.getName()).ifPresent(u -> db.update(
                "INSERT INTO nuobo_buyer_items (buyer_id,item_kind,item_id) VALUES (?,'MESSAGE',?)",
                u.getId(), messageId));
        }
    }

    public List<Long> favorites(Long buyer) {
        return db.queryForList("SELECT item_id FROM nuobo_buyer_items WHERE buyer_id=? AND item_kind='FAVORITE' ORDER BY saved_at DESC,item_id DESC", Long.class, buyer);
    }

    public void save(Long buyer, Long id, boolean wanted) {
        if (wanted) db.update("INSERT IGNORE INTO nuobo_buyer_items (buyer_id,item_kind,item_id) VALUES (?,'FAVORITE',?)",buyer,id);
        else db.update("DELETE FROM nuobo_buyer_items WHERE buyer_id=? AND item_kind='FAVORITE' AND item_id=?",buyer,id);
    }

    public int messageCount(Long buyer) {
        return db.queryForObject("SELECT COUNT(*) FROM contact_messages c JOIN nuobo_buyer_items i ON i.item_id=c.id WHERE i.buyer_id=? AND i.item_kind='MESSAGE'", Integer.class,buyer);
    }

    public List<Map<String,Object>> messages(Long buyer) {
        return db.query("""
            SELECT c.id,c.created_at,c.message,c.product_model,c.status
            FROM contact_messages c JOIN nuobo_buyer_items i ON i.item_id=c.id
            WHERE i.buyer_id=? AND i.item_kind='MESSAGE' ORDER BY c.id DESC
            """,(r,n) -> {
            Map<String,Object> row=new HashMap<>();
            row.put("number",r.getLong(1));
            row.put("sent",r.getTimestamp(2).toLocalDateTime());
            row.put("body",r.getString(3));
            String model=r.getString(4);
            row.put("title",model==null||model.isBlank()?"Contact request":model);
            row.put("state",switch(String.valueOf(r.getString(5))) {
                case "NEW" -> "Received";
                case "REPLIED" -> "Replied";
                case "CLOSED","RESOLVED" -> "Closed";
                default -> "In review";
            });
            return row;
        },buyer);
    }
}
