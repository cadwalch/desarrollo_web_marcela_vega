package tareas.tarea4.controllers;

import java.util.Map;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import tareas.tarea4.services.ApiService;

@RestController
public class ApiController {

    private final ApiService apiService;

    public ApiController(ApiService apiService) {
        this.apiService = apiService;
    }

    @PostMapping("/api/avisos/{avisoId}/nota")
    public Map<String, Object> agregarNotaEndpoint(
        @PathVariable("avisoId") Long avisoId,
        @RequestParam("nota") Integer nota
    ) {
        try {
            Double nuevoPromedio = apiService.agregarNota(avisoId, nota);

            return Map.of(
                "ok", true,
                "promedio", nuevoPromedio
            );

        } catch (Exception e) {
            return Map.of(
                "ok", false,
                "error", e.getMessage()
            );
        }
    }
}
