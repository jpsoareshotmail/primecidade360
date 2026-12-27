package br.com.primecidade360.repository;

import br.com.primecidade360.entity.RegistroModulo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface RegistroModuloRepository extends JpaRepository<RegistroModulo, UUID> {

    List<RegistroModulo> findByMunicipioIdAndModuloAndFuncionalidadeOrderByCriadoEmDesc(
            UUID municipioId, String modulo, String funcionalidade);

    List<RegistroModulo> findByMunicipioIdAndModuloOrderByCriadoEmDesc(
            UUID municipioId, String modulo);
}
