package tareas.tarea4.models;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Column;

@Entity
@Table(name = "nota")
public class Nota {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "aviso_id", nullable = false)
    private Long avisoId;

    @Column(name = "nota", nullable = false)
    private Integer nota;

    public Nota() {
    }

    public Nota(Long avisoId, Integer nota) {
        this.avisoId = avisoId;
        this.nota = nota;
    }

    public Long getId() {
        return id;
    }

    public Long getAvisoId() {
        return avisoId;
    }

    public Integer getNota() {
        return nota;
    }
}
