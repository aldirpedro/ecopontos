package pt.ecopontos.soap;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlType;
import java.math.BigDecimal;

/** Uma linha do relatório: quilos de um material no mês. */
@XmlAccessorType(XmlAccessType.FIELD)
@XmlType(name = "linhaRelatorio", propOrder = {"material", "entregas", "kg"})
public class LinhaRelatorio {

    private String material;
    private long entregas;
    private BigDecimal kg;

    public LinhaRelatorio() {
    }

    public LinhaRelatorio(String material, long entregas, BigDecimal kg) {
        this.material = material;
        this.entregas = entregas;
        this.kg = kg;
    }

    public String getMaterial() { return material; }
    public long getEntregas() { return entregas; }
    public BigDecimal getKg() { return kg; }
}
