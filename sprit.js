// script.js - lógica de la demo: login, firebase (ejemplo), sensores, service worker, notificaciones

/* --------- LOGIN (cliente) --------- */
const formLogin = document.getElementById('formLogin');
const perfil = document.getElementById('profile');
const perfilNombre = document.getElementById('perfilNombre');
const logoutBtn = document.getElementById('logoutBtn');
const loginMsg = document.getElementById('loginMsg');

function showProfile(name){
  perfilNombre.textContent = name;
  perfil.classList.remove('hidden');
  formLogin.classList.add('hidden');
}

function showLogin(){
  perfil.classList.add('hidden');
  formLogin.classList.remove('hidden');
}

function saveSessionLocal(user){
  localStorage.setItem('tutorial_user', JSON.stringify(user));
}

function getSession(){
  const raw = localStorage.getItem('tutorial_user');
  return raw ? JSON.parse(raw) : null;
}

formLogin?.addEventListener('submit', (e)=>{
  e.preventDefault();
  const user = document.getElementById('usuario').value.trim();
  const pass = document.getElementById('contrasena').value;
  if(!user || pass.length < 6){
    loginMsg.textContent = 'Usuario y contraseña válidos (contraseña mínimo 6 caracteres).';
    return;
  }
  // Simulación de autenticación
  // EN PRODUCCIÓN: llamar al servidor o proveedor (Firebase Auth, etc.)
  saveSessionLocal({user, loginAt: Date.now()});
  loginMsg.textContent = '';
  showProfile(user);
});

/* cerrar sesión */
logoutBtn?.addEventListener('click', ()=>{
  localStorage.removeItem('tutorial_user');
  showLogin();
});

/* restaurar sesión si existe */
document.addEventListener('DOMContentLoaded', ()=>{
  const s = getSession();
  if(s) showProfile(s.user);
});

/* --------- FIREBASE (ejemplo) ---------
  Instrucciones:
  1) Ve a Firebase Console, crea proyecto y agrega app web.
  2) Copia la config y pégala en firebaseConfig abajo.
  3) Incluye los scripts de Firebase o usa SDK via npm (si usas bundler).
-------------------------------------*/

// Ejemplo de configuración (SUSTITUIR con tu configuración real)
const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_AUTH_DOMAIN",
  projectId: "TU_PROJECT_ID",
  // ... demás campos
};

// NOTA: en este ejemplo no cargamos las librerías de Firebase para no hacer requests desde este demo.
// Si quieres probar Firebase: en tu index.html incluye los scripts oficiales y descomenta / usa el código de inicialización.

// Ejemplo (teórico) de guardar un documento:
// import { initializeApp } from "https://www.gstatic.com/firebasejs/9.XX.X/firebase-app.js";
// import { getFirestore, collection, addDoc, getDocs } from "https://www.gstatic.com/firebasejs/9.XX.X/firebase-firestore.js";
// const app = initializeApp(firebaseConfig);
// const db = getFirestore(app);

/* --------- SERVICE WORKER - Registro (ver sw.js) --------- */
if('serviceWorker' in navigator){
  window.addEventListener('load', ()=>{
    navigator.serviceWorker.register('sw.js')
      .then(reg => console.log('Service Worker registrado', reg))
      .catch(err => console.warn('Service Worker NO registrado', err));
  });
}

/* --------- SENSORES: Geolocation y DeviceMotion --------- */
const geoBtn = document.createElement('button');
geoBtn.textContent = 'Probar ubicación';
geoBtn.style.marginTop = '8px';
document.getElementById('sensores')?.appendChild(geoBtn);

geoBtn.addEventListener('click', ()=>{
  if(!navigator.geolocation){
    alert('Geolocation no soportado por el navegador.');
    return;
  }
  navigator.geolocation.getCurrentPosition(pos=>{
    // ¡ERROR CORREGIDO! Usando comillas invertidas (backticks) para el template literal
    alert(`Lat: ${pos.coords.latitude}, Lon: ${pos.coords.longitude}`);
  }, err=>{
    alert('Error al obtener ubicación: ' + err.message);
  }, {enableHighAccuracy:true, timeout:5000});
});

/* DeviceMotion - algunos navegadores requieren permiso explícito (especialmente iOS) */
const motionBtn = document.createElement('button');
motionBtn.textContent = 'Probar acelerómetro';
motionBtn.style.marginLeft = '8px';
document.getElementById('sensores')?.appendChild(motionBtn);

function handleMotion(e){
  const acc = e.accelerationIncludingGravity || e.acceleration;
  console.log('Aceleración', acc);
  // Podrías mostrar en la UI...
}

motionBtn.addEventListener('click', async ()=>{
  // iOS requiere permiso (DeviceMotionEvent.requestPermission)
  if(typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function'){
    try{
      const permiso = await DeviceMotionEvent.requestPermission();
      if(permiso !== 'granted'){ alert('Permiso denegado para DeviceMotion'); return; }
    }catch(e){ alert('Error pidiendo permiso: ' + e); return; }
  }
  window.addEventListener('devicemotion', handleMotion);
  alert('Escuchando eventos devicemotion (abre la consola para ver valores).');
});

/* --------- NOTIFICACIONES (permiso básico) --------- */
const notifBtn = document.createElement('button');
notifBtn.textContent = 'Pedir permiso notificaciones';
notifBtn.style.marginLeft = '8px';
document.getElementById('notificaciones')?.appendChild(notifBtn);

notifBtn.addEventListener('click', async ()=>{
  if(!('Notification' in window)){
    alert('Notificaciones no soportadas en este navegador.');
    return;
  }
  const permiso = await Notification.requestPermission();
  if(permiso === 'granted'){
    new Notification('Prueba', {body: 'Notificación local permitida desde este tutorial.'});
  } else {
    alert('Permiso de notificaciones denegado o pendiente.');
  }
});

/* --------- UTIL: mostrar console info al usuario (opcional) --------- */
console.log('Tutorial cargado. Revisa las secciones: Login, BD, Offline, Sensores, Notificaciones.');

