package tareas.tarea4.services;

import java.util.List;

import org.springframework.stereotype.Service;

import tareas.tarea4.models.AvisoAdopcion;
import tareas.tarea4.models.AvisoAdopcionRepository;
import tareas.tarea4.models.Nota;
import tareas.tarea4.models.NotaRepository;

@Service
public class ApiService {

    private final AvisoAdopcionRepository avisoRepository;
    private final NotaRepository notaRepository;

    public ApiService(
        AvisoAdopcionRepository avisoRepository,
        NotaRepository notaRepository
    ) {
        this.avisoRepository = avisoRepository;
        this.notaRepository = notaRepository;
    }
    public Double agregarNota(Long avisoId, Integer nota) {


        if (nota < 1 || nota > 7) {
            throw new IllegalArgumentException("La nota debe estar entre 1 y 7.");
        }

        AvisoAdopcion aviso = avisoRepository.findById(avisoId).orElse(null);
        if (aviso == null) {
            throw new IllegalArgumentException("Aviso no encontrado: " + avisoId);
        }

        Nota nuevaNota = new Nota(avisoId, nota);
        notaRepository.save(nuevaNota);

        List<Nota> notas = notaRepository.findByAvisoId(avisoId);

        double suma = 0;
        for (Nota n : notas) {
            suma += n.getNota();
        }
        double promedio = suma / notas.size();

        return promedio;
    }
}
