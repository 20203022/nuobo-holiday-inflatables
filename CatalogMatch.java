package com.noble.shop.service;

import com.noble.shop.model.Product;
import java.util.*;
import java.util.regex.*;
import java.util.function.Predicate;

/** Buyer-facing search. Explicit units refer to height, not the largest shipping dimension. */
final class CatalogMatch implements Predicate<Product> {
    private static final Pattern HEIGHT=Pattern.compile("(?i)\\bH(?:eight)?\\s*:\\s*(\\d+(?:\\.\\d+)?)\\s*m");
    private static final Pattern UNITS=Pattern.compile("(?i)(?<![\\p{L}\\d.])(\\d{1,4}(?:\\.\\d{1,3})?)\\s*[- ]?\\s*(feet\\b|foot\\b|ft\\b|['′]|metres?\\b|meters?\\b|m\\b)");
    private static final Pattern PUNCT=Pattern.compile("[^\\p{L}\\p{N}.]+");
    private static final Pattern SEPARATORS=Pattern.compile("[\\s_-]+");
    private static final Map<String,String> ALIASES=Map.ofEntries(
        Map.entry("xmas","christmas"),Map.entry("snowmen","snowman"),Map.entry("trees","tree"),
        Map.entry("santas","santa"),Map.entry("arches","arch"),Map.entry("archways","arch"),
        Map.entry("archway","arch"),Map.entry("ghosts","ghost"),Map.entry("pumpkins","pumpkin"),
        Map.entry("cats","cat"),Map.entry("witches","witch"),Map.entry("inflatable",""),
        Map.entry("inflatables",""),Map.entry("decorations",""),Map.entry("decoration",""));
    private final List<String> words;
    private final String raw,sku;
    private final boolean feet;
    private final double amount;

    CatalogMatch(String q){
        raw=q.trim().toLowerCase(Locale.ROOT);
        sku=SEPARATORS.matcher(raw).replaceAll("");
        String term=raw.replaceAll("\\bsanta\\s+claus\\b","santa").replaceAll("\\bx-mas\\b","christmas");
        Matcher m=UNITS.matcher(term);
        if(m.find()&&!sku.startsWith("qm")){
            amount=Double.parseDouble(m.group(1));
            feet=!m.group(2).startsWith("m");
            term=term.substring(0,m.start())+" "+term.substring(m.end());
        }else{amount=-1;feet=false;}
        words=Arrays.stream(PUNCT.split(term)).map(s->ALIASES.getOrDefault(s,s)).filter(s->!s.isEmpty()).distinct().toList();
    }

    @Override public boolean test(Product p){
        String model=Objects.toString(p.getModel(),"").toLowerCase(Locale.ROOT);
        if(!sku.isEmpty()&&amount<0&&SEPARATORS.matcher(model).replaceAll("").contains(sku))return true;
        if(sku.startsWith("qm"))return false;
        if(amount>=0){
            Matcher h=HEIGHT.matcher(Objects.toString(p.getSizeInfo(),""));
            if(!h.find())return false;
            double meters=Double.parseDouble(h.group(1));
            if(feet){
                double ft=meters/0.3048;
                if(amount==Math.floor(amount)?Math.round(ft)!=amount:Math.abs(ft-amount)>.050001)return false;
            }else if(Math.abs(meters-amount)>.001)return false;
        }
        String core=String.join(" ",Objects.toString(p.getCategory(),""),Objects.toString(p.getNameEn(),""),
              Objects.toString(p.getNameCn(),""),model).toLowerCase(Locale.ROOT);
        if(words.isEmpty())return amount>=0||raw.isBlank()||raw.matches(".*[\\p{L}\\p{N}].*");
        if(words.stream().allMatch(core::contains))return true;
        if(amount>=0)return false;
        // Preserve existing literal queries for descriptive text, features and dimension strings.
        return String.join(" ",Objects.toString(p.getFeatureTagsEn(),""),Objects.toString(p.getDescriptionEn(),""),
               Objects.toString(p.getSizeInfo(),"")).toLowerCase(Locale.ROOT).contains(raw);
    }
}
