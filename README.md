# integration-salesforce-streaming

Este microservicio es el encargado de recibir los eventos desde salesforce usando streaming API
Del otro lado podria ser un proveedor notificando eventos de delivery o cambio de estado de una entidad

## References
Este microservicio ha sigo generado usando nestJS
Se recomienda revisar documentacion de [Nx](https://nx.dev).
Se recomienda revisar la documentación de Amazon SNS: [DOCS](https://aws.amazon.com/es/sns/?whats-new-cards.sort-by=item.additionalFields.postDateTime&whats-new-cards.sort-order=desc)
Documentacion de Salesforce sobre Streaming API: [Salesforce] (https://developer.salesforce.com/docs/atlas.en-us.api_streaming.meta/api_streaming/intro_stream.htm)



### **Stack**:
- Node.js v14
- Nx: Sistema/framework de construcción de proyecto rápido y extensible
- convict: Para manejar la configuración de la aplicacion.
- nestJS
- jest-sonar-reporter: Procesador que convierte la salida de Jest al formato de datos de prueba genérico de Sonar. 
- docker: para ejecucion de sonarQube en forma local
- jsforce: libreria javascript de salesforce

# Comando usados en la creacion
Creando la app `api`

*NOTE: Todos los camandos a continuacion estan con el flag `--dry-run` para que se efectuen cambios hay que sacarlo*

```bash
yarn nx generate @nrwl/nest:application --name=api --standaloneConfig --no-interactive --dry-run
```

Creando la libreria `salesforce-streaming` de capa de negocio/aplicacion

```bash
nx g @nrwl/nest:library --name=salesforce-streaming --importPath=@infra/salesforce-streaming --no-interactive --dry-run
```

Creando modulo y servicio para subcribirse a los eventos de provider
```bash
nx g @nrwl/nest:module --name=app/provider-events --no-interactive --dry-run
```
```bash
nx g @nrwl/nest:service --name=app/provider-events --no-interactive --dry-run
```

Creando la libreria `eventbus-publisher` de capa de negocio/aplicacion

```bash
nx g @nrwl/nest:library --name=eventbus-publisher --importPath=@infra/eventbus-publisher --no-interactive --dry-run
```



# Generar eventos de prueba en test salesforce
```login
curl --location --request POST 'https://test.salesforce.com/services/oauth2/token' \
--form 'grant_type="password"' \
--form 'client_id="clientid"' \
--form 'client_secret="secret"' \
--form 'username="integracion.salesforce@provider.com.dev"' \
--form 'password="pass"'
```

```generar eventos
curl --location --request PATCH 'https://company--dev.my.salesforce.com/services/data/v51.0/sobjects/FinServ__Object/Id_de_tracking/123456783' \
--header 'Authorization: Bearer {{token}}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "Estado_de_envio__c": "En viaje",
  "Motivo_de_estado__c": "Distribucion",
  "Fecha_de_ultima_actualizacion__c": "2022-06-04T15:20:11",
  "Id_pedido_interno": "27030334"
}'
```

# Pruebas de concurrencia
Para las pruebas de concurrencia, realizar los siguientes pasos: --

1. Obtener credenciales AWS
Ingresar a AWS, obtener credenciales con la option 1: Set AWS environment variables y pegar en terminal
```
export AWS_ACCESS_KEY_ID="Access Key from AWS"
export AWS_SECRET_ACCESS_KEY="Secret Key from AWS"
export AWS_SESSION_TOKEN="Token from AWS"
```

2. Modificar en .env

CACHE_REDIS_URL=default@redis:6379
CACHE_REDIS_TOKEN=redispw


3. Correr docker compose con 3 replicas del servicio un 1 recurso redis
```bash
docker-compose up
```

4. Interactuar con Redis desde terminal
```bash
docker exec -it app_redis_1 redis-cli
```

5. Consultar las keys
```bash
keys *
```

