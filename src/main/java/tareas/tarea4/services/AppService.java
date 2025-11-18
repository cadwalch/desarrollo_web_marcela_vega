package tareas.tarea4.services;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import tareas.tarea4.models.AvisoAdopcion;
import tareas.tarea4.models.AvisoAdopcionRepository;
import tareas.tarea4.models.Nota;
import tareas.tarea4.models.NotaRepository;
import tareas.tarea4.services.dto.AvisoConNotaDTO;
import java.util.Comparator;
import tareas.tarea4.services.dto.PodioAvisoDTO;
import tareas.tarea4.models.Foto;
import tareas.tarea4.models.FotoRepository;

@Service
public class AppService {

    private final AvisoAdopcionRepository avisoRepository;
    private final NotaRepository notaRepository;
    private final FotoRepository fotoRepository;

    public AppService(
        AvisoAdopcionRepository avisoRepository,
        NotaRepository notaRepository,
        FotoRepository fotoRepository
    ) {
        this.avisoRepository = avisoRepository;
        this.notaRepository = notaRepository;
        this.fotoRepository = fotoRepository;
    }

    public List<AvisoConNotaDTO> getAvisosConNotas() {

        List<AvisoAdopcion> avisos = avisoRepository.findAll();
        List<AvisoConNotaDTO> resultado = new ArrayList<>();

        for (AvisoAdopcion aviso : avisos) {

            AvisoConNotaDTO dto = new AvisoConNotaDTO();
            
            dto.id = aviso.getId();
            dto.fechaPublicacion = aviso.getFechaIngreso().toString();

            dto.comuna = aviso.getComunaId().toString();
            dto.sector = aviso.getSector();

            dto.cantidadTipo = aviso.getCantidad() + " " + aviso.getTipo();
            dto.edadFmt = aviso.getEdad() + (aviso.getUnidadMedida().equals("m") ? " meses" : " años");


            List<Nota> notas = notaRepository.findByAvisoId(aviso.getId());
            
            if (notas.isEmpty()) {
                dto.promedioNota = null;
            } else {
                double suma = 0;
                for (Nota n : notas) {
                    suma += n.getNota();
                }
                dto.promedioNota = suma / notas.size();
            }

            resultado.add(dto);
        }

        return resultado;
    }


    public List<PodioAvisoDTO> getPodioTop3() {

    List<AvisoConNotaDTO> avisos = getAvisosConNotas();
    List<PodioAvisoDTO> podio = new ArrayList<>();

    for (AvisoConNotaDTO a : avisos) {
        if (a.promedioNota != null) {
            PodioAvisoDTO p = new PodioAvisoDTO();
            p.id = a.id;
            p.nombre = a.cantidadTipo + " - " + a.edadFmt + " (" + a.comuna + ")";
            p.promedio = a.promedioNota;

            List<Foto> fotos = fotoRepository.findByActividadId(a.id.intValue());
            if (!fotos.isEmpty()) {
                p.imgUrl = fotos.get(0).getRutaArchivo(); 
            } else {
                p.imgUrl = null;
            }

            podio.add(p);
        }
    }

    podio.sort(new Comparator<PodioAvisoDTO>() {
        @Override
        public int compare(PodioAvisoDTO o1, PodioAvisoDTO o2) {
            return Double.compare(o2.promedio, o1.promedio);
        }
    });

    if (podio.size() > 3) {
        return podio.subList(0, 3);
    } else {
        return podio;
    }
}
}
