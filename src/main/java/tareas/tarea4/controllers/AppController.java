package tareas.tarea4.controllers;

import java.util.List;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import tareas.tarea4.services.AppService;
import tareas.tarea4.services.dto.AvisoConNotaDTO;
import tareas.tarea4.services.dto.PodioAvisoDTO;

@Controller
public class AppController {

    private final AppService appService;

    public AppController(AppService appService) {
        this.appService = appService;
    }

    @GetMapping("/")
    public String rootRedirect() {
        return "redirect:/avisos";
    }

    @GetMapping("/avisos")
    public String avisosRoute(Model model) {
        List<AvisoConNotaDTO> avisos = appService.getAvisosConNotas();
        model.addAttribute("avisos", avisos);
        return "avisos";
    }

    @GetMapping("/podio")
    public String podioRoute(Model model) {

    List<PodioAvisoDTO> top = appService.getPodioTop3();
    model.addAttribute("top", top);

    return "podio";
}

}
