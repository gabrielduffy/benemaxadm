ARG BASE=coollabsio/coolify:4.7.10
FROM ${BASE}
USER root
COPY TraducaoPtBr.php /var/www/html/app/Http/Middleware/TraducaoPtBr.php
COPY benemax-ptbr.json /var/www/html/lang/benemax-ptbr.json
COPY public/ /var/www/html/public/
RUN sed -i "s/^\(\s*\)PreventHtmlTransform::class,/\1PreventHtmlTransform::class,\n\1\\\\App\\\\Http\\\\Middleware\\\\TraducaoPtBr::class,/" /var/www/html/app/Http/Kernel.php \
 && grep -q "TraducaoPtBr::class" /var/www/html/app/Http/Kernel.php \
 && sed -i "s/name: .Coolify., theme: null/name: 'BenemaxADM', theme: null/" /var/www/html/resources/views/layouts/base.blade.php \
 && sed -i "s/Coolify/BenemaxADM/g" /var/www/html/public/site.webmanifest \
 && php /var/www/html/artisan view:clear >/dev/null 2>&1 || true
RUN chown -R www-data:www-data /var/www/html/app/Http/Middleware/TraducaoPtBr.php /var/www/html/lang/benemax-ptbr.json /var/www/html/public
USER www-data
