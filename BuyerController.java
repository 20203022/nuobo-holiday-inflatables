package com.noble.shop.controller;

import com.noble.shop.service.*;
import com.noble.shop.model.*;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.*;
import java.util.stream.Collectors;

@Controller
@RequestMapping("/account")
public class BuyerController {
    private final BuyerLibrary library;
    private final ProductService products;
    public BuyerController(BuyerLibrary library, ProductService products) {
        this.library=library;
        this.products=products;
    }

    @GetMapping("/saved/ids")
    @ResponseBody
    public List<Long> ids(Authentication auth) {
        return library.favorites(library.owner(auth).getId());
    }

    @PostMapping("/saved/{id}")
    @ResponseBody
    public List<Long> save(Authentication auth, @PathVariable Long id, @RequestParam boolean wanted) {
        Long buyer=library.owner(auth).getId();
        if (wanted && products.findById(id).filter(Product::isPublished).isEmpty())
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        library.save(buyer,id,wanted);
        return library.favorites(buyer);
    }

    @GetMapping({"/saved","/inquiries"})
    public String collections(Authentication auth, Model model, jakarta.servlet.http.HttpServletRequest request) {
        User user=library.owner(auth);
        model.addAttribute("user",user);
        model.addAttribute("robots","noindex,nofollow");
        if (request.getServletPath().equals("/account/inquiries")) {
            model.addAttribute("messages",library.messages(user.getId()));
            return "account/inquiries";
        }
        Map<Long,Product> published=products.getAllPublished().stream().collect(Collectors.toMap(Product::getId,p->p));
        List<Long> saved=library.favorites(user.getId());
        model.addAttribute("products",saved.stream().map(published::get).filter(Objects::nonNull).toList());
        model.addAttribute("unavailable",saved.stream().filter(id->!published.containsKey(id)).toList());
        return "account/saved";
    }
}
