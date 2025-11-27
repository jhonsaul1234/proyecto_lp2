# Documentación: Relación entre Usuarios y Roles

## Tabla `usuario_roles`

Esta tabla es una **tabla intermedia** (many-to-many) que relaciona usuarios con roles.

### Estructura:
- `usuario_id` (FK) → ID del usuario en la tabla `usuarios`
- `rol_id` (FK) → ID del rol en la tabla `roles`

### Cómo funciona:

1. **Cuando se crea un usuario**, se le asignan roles automáticamente:
   - **Admin**: Se asigna el rol `ROLE_ADMIN` (ID = 1)
   - **Usuario cliente**: Se asigna el rol `ROLE_USER` (ID = 2)
   - **Usuario nuevo desde reserva**: Se asigna el rol `ROLE_USER` (ID = 2) por defecto

2. **Los IDs de los roles** se obtienen de la tabla `roles`:
   - ID 1 = `ROLE_ADMIN`
   - ID 2 = `ROLE_USER`
   - ID 3 = `ROLE_VENDEDOR`

### Ejemplos de datos en `usuario_roles`:

| usuario_id | rol_id |
|------------|--------|
| 1          | 1      | ← Usuario admin tiene rol ADMIN
| 2          | 2      | ← Usuario cliente tiene rol USER
| 3          | 2      | ← Usuario nuevo de reserva tiene rol USER
| 4          | 2      | ← Usuario nuevo de reserva tiene rol USER

### Cómo se llena automáticamente:

Cuando el código hace:
```java
usuario.setRoles(roles);
usuarioRepository.save(usuario);
```

JPA automáticamente:
1. Inserta/actualiza las filas en `usuario_roles`
2. Elimina relaciones antiguas si se cambiaron los roles
3. Crea nuevas relaciones según los roles asignados

### Verificación en la BD:

Para verificar que todo está correcto, puedes ejecutar:

```sql
-- Ver todos los usuarios con sus roles
SELECT u.id, u.username, u.email, r.nombre as rol
FROM usuarios u
JOIN usuario_roles ur ON u.id = ur.usuario_id
JOIN roles r ON ur.rol_id = r.id;

-- Ver la tabla usuario_roles directamente
SELECT * FROM usuario_roles;
```

### Nota importante:

**NO necesitas llenar manualmente esta tabla**. Spring JPA la maneja automáticamente cuando:
- Se crea un nuevo usuario
- Se actualiza un usuario existente
- Se cambian los roles de un usuario





