FROM nginx:1.27-alpine

RUN apk add --no-cache curl
RUN rm -rf /usr/share/nginx/html/*

COPY glosario.html /usr/share/nginx/html/
COPY guia-docente.html /usr/share/nginx/html/
COPY index.html /usr/share/nginx/html/
COPY modulo-1-del-crud-al-gameloop.html /usr/share/nginx/html/
COPY modulo-10-multijugador-red.html /usr/share/nginx/html/
COPY modulo-11-ia-enemigos-navegacion.html /usr/share/nginx/html/
COPY modulo-2-motores-mercado.html /usr/share/nginx/html/
COPY modulo-3-gdd-vertical-slice.html /usr/share/nginx/html/
COPY modulo-4-arte-ui-audio.html /usr/share/nginx/html/
COPY modulo-5-entorno-ia-git.html /usr/share/nginx/html/
COPY modulo-6-construccion-centinela.html /usr/share/nginx/html/
COPY modulo-7-gamefeel-depuracion.html /usr/share/nginx/html/
COPY modulo-8-salto-2d-a-3d.html /usr/share/nginx/html/
COPY modulo-9-publicacion-multimotor.html /usr/share/nginx/html/
COPY primeros-pasos-godot.html /usr/share/nginx/html/
COPY ruta-profesional.html /usr/share/nginx/html/
COPY tu-segundo-juego.html /usr/share/nginx/html/
COPY devbrain-prose.css /usr/share/nginx/html/
COPY devbrain-prose.js /usr/share/nginx/html/
COPY guide.manifest.json /usr/share/nginx/html/
COPY deliverables.registry.json /usr/share/nginx/html/
COPY css/ /usr/share/nginx/html/css/
COPY js/ /usr/share/nginx/html/js/
COPY img/ /usr/share/nginx/html/img/
COPY downloads/ /usr/share/nginx/html/downloads/

EXPOSE 80

HEALTHCHECK --interval=5m --timeout=10s --start-period=10s --start-interval=5s --retries=3 \
  CMD curl -fsS http://localhost:80/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
