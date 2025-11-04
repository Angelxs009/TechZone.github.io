window.TZ_I18N = (function(){
  const dict={
    es:{buscar:'Buscar', productos:'Productos', acerca:'Acerca de', contacto:'Contacto', privacidad:'Privacidad',
      hero_msg:'Tu tienda de celulares: rápido, claro y sin complicaciones.', ver_catalogo:'Ver catálogo', ver_ofertas:'Ver ofertas',
      populares:'Populares esta semana', catalogo_celulares:'Catálogo de celulares', filtros:'Filtros', marca:'Marca',
      precio_min:'Precio mín.', precio_max:'Precio máx.', ordenar:'Ordenar', aplicar:'Aplicar', limpiar:'Limpiar',
      ver_detalles:'Ver detalles', agregar:'Agregar', agregar_carrito:'Agregar al carrito', ver_carrito:'Ver carrito',
      tu_carrito:'Tu carrito', subtotal:'Subtotal:', envio:'Envío estimado:', total:'Total:', vaciar:'Vaciar', proceder_pago:'Proceder al pago',
      checkout:'Checkout', correo:'Correo electrónico', nombre:'Nombre completo', direccion:'Dirección',
      comprar_invitado:'Puedes comprar como invitado o iniciar sesión:', invitado:'Invitado', iniciar_sesion:'Iniciar sesión',
      usuario:'Usuario', clave:'Clave', siguiente:'Siguiente', atras:'Atrás', confirmar_compra:'Confirmar compra',
      acerca_de:'Acerca de TECHZONE', enviar:'Enviar'},
    en:{buscar:'Search', productos:'Products', acerca:'About', contacto:'Contact', privacidad:'Privacy',
      hero_msg:'Your mobile store: fast, clear and hassle-free.', ver_catalogo:'View catalog', ver_ofertas:'View deals',
      populares:'Popular this week', catalogo_celulares:'Cellphones catalog', filtros:'Filters', marca:'Brand',
      precio_min:'Min price', precio_max:'Max price', ordenar:'Sort', aplicar:'Apply', limpiar:'Clear',
      ver_detalles:'View details', agregar:'Add', agregar_carrito:'Add to cart', ver_carrito:'View cart',
      tu_carrito:'Your cart', subtotal:'Subtotal:', envio:'Estimated shipping:', total:'Total:', vaciar:'Empty cart', proceder_pago:'Checkout',
      checkout:'Checkout', correo:'Email', nombre:'Full name', direccion:'Address',
      comprar_invitado:'Buy as guest or sign in:', invitado:'Guest', iniciar_sesion:'Sign in',
      usuario:'User', clave:'Password', siguiente:'Next', atras:'Back', confirmar_compra:'Confirm order',
      acerca_de:'About TECHZONE', enviar:'Send'}
  };
  function apply(lang){
    document.documentElement.lang=lang;
    document.querySelectorAll('[data-i18n]').forEach(el=>{
      const k=el.getAttribute('data-i18n'); if(dict[lang][k]) el.textContent=dict[lang][k];
    });
  }
  return {apply, dict};
})();