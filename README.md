# My Lunch - Planificador de Comidas

App para planificar menús semanales de almuerzo y cena, gestionar tu despensa y generar listas de compras automáticamente.

## Setup Firebase (una sola vez)

### 1. Crear proyecto Firebase

1. Ir a [Firebase Console](https://console.firebase.google.com)
2. Click "Agregar proyecto" → Nombrar "my-lunch" → Crear
3. En la página del proyecto, click el ícono web (`</>`) para agregar una app web
4. Nombrar "my-lunch" → Registrar → Copiar los valores del `firebaseConfig`

### 2. Activar Authentication

1. En Firebase Console → Authentication → Comenzar
2. Habilitar el proveedor "Correo electrónico/Contraseña"
3. Ir a la pestaña "Users" → Agregar usuario → Ingresar el email y contraseña que van a usar

### 3. Activar Firestore

1. En Firebase Console → Firestore Database → Crear base de datos
2. Elegir "Iniciar en modo de prueba" (luego aplicamos las reglas seguras)
3. Elegir la ubicación más cercana (ej: `southamerica-east1` para Argentina)

### 4. Configurar variables de entorno

Copiar `.env.example` a `.env` y completar con los valores del paso 1:

```bash
cp .env.example .env
```

### 5. Aplicar reglas de seguridad de Firestore

```bash
npx firebase-tools deploy --only firestore:rules
```

## Desarrollo local

```bash
npm install
npm run dev
```

## Deploy con GitHub Actions

### 1. Crear service account

1. Firebase Console → Configuración del proyecto → Cuentas de servicio
2. Click "Generar nueva clave privada" → Descargar JSON

### 2. Configurar secrets en GitHub

En el repo → Settings → Secrets and variables → Actions, agregar:

- `FIREBASE_SERVICE_ACCOUNT`: el contenido completo del JSON del paso anterior
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

Cada push a `main` despliega automáticamente.

## Deploy manual

```bash
npm run build
npx firebase-tools deploy --only hosting
```
