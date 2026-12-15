package pt.ecopontos.soap;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlElement;
import jakarta.xml.bind.annotation.XmlType;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/** Resposta SOAP do relatório mensal para a câmara municipal (US07). */
@XmlAccessorType(XmlAccessType.FIELD)
@XmlType(name = "dadosRelatorio", propOrder = {"mes", "ano", "totalKg", "totalEntregas", "linhas"})
public class RelatorioMensal {

    private int mes;
    private int ano;
    private BigDecimal totalKg = BigDecimal.ZERO;
    private long totalEntregas;

    @XmlElement(name = "linha")
    private List<LinhaRelatorio> linhas = new ArrayList<>();

    public RelatorioMensal() {
    }

    public RelatorioMensal(int mes, int ano) {
        this.mes = mes;
        this.ano = ano;
    }

    public void adicionar(LinhaRelatorio l) {
        linhas.add(l);
        totalKg = totalKg.add(l.getKg());
        totalEntregas += l.getEntregas();
    }

    public int getMes() { return mes; }
    public int getAno() { return ano; }
    public BigDecimal getTotalKg() { return totalKg; }
    public long getTotalEntregas() { return totalEntregas; }
    public List<LinhaRelatorio> getLinhas() { return linhas; }
}
