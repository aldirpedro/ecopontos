package pt.ecopontos.rest;

import jakarta.annotation.security.DeclareRoles;
import jakarta.ws.rs.ApplicationPath;
import jakarta.ws.rs.core.Application;

/** Ativa o JAX-RS: todos os recursos ficam em /ecopontos/api/... */
@ApplicationPath("/api")
@DeclareRoles({"DELEGADO", "PROFESSOR"})
public class RestApplication extends Application {
}
