/* Configuración local. Pega aquí tu clave de Google Maps Platform.

   Esta clave viaja al navegador, así que NO es secreta: protégela en
   https://console.cloud.google.com/google/maps-apis/credentials
     1. Restricciones de aplicación → "Sitios web" (referrer HTTP): tu dominio, p. ej. https://tudominio.com/*
     2. Restricciones de API → solo "Maps JavaScript API" y "Places API (New)".

   Para probar sin facturación puedes generar una clave de demostración (caduca y tiene límite diario,
   no sirve para producción): https://mapsplatform.google.com/maps-demo-key

   Sin clave, la sección «Cerca de aquí» no se muestra. */
window.MWC_CONFIG = {
  mapsKey: 'AIzaSyAd6ZwBg_zqypdu2iun6KtNvsOEK-auvaE'
};
