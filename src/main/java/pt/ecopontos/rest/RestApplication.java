package pt.ecopontos.rest;

import jakarta.ws.rs.ApplicationPath;
import jakarta.ws.rs.core.Application;

/** Ativa o JAX-RS: todos os recursos ficam em /ecopontos/api/... */
@ApplicationPath("/api")
public class RestApplication extends Application {
}
