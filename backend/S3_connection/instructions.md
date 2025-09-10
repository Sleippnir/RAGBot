## Guía de Configuración de Credenciales de AWS para Boto3

Esta guía te ayudará a configurar tus credenciales de AWS en tu máquina local para que las herramientas de Python, como boto3, puedan acceder a los recursos de AWS de forma segura. El método recomendado es usar el archivo de credenciales.

---

### **Método 1: Archivo de Credenciales AWS (Recomendado)**

Este es el método más seguro y estandarizado para gestionar las credenciales, ya que almacena las claves en un archivo de configuración separado de tu código.

#### **Paso 1: Localiza o crea el directorio `.aws`**

**En Windows:**
- Abre el Explorador de Archivos y navega a tu directorio de usuario (por lo general, `C:\Users\tu-usuario`).
- Crea una nueva carpeta llamada `.aws`.

**En macOS / Linux:**
- Abre la Terminal y ejecuta:
  ```bash
  mkdir ~/.aws
  ```

---

#### **Paso 2: Crea el archivo `credentials`**

Dentro del directorio `.aws`, necesitas un archivo llamado `credentials` (sin extensión).

**En Windows:**
- Abre el Bloc de Notas.
- Copia y pega el siguiente contenido, reemplazando los valores de `[tu_id_clave]` y `[tu_clave_secreta]` con tus credenciales reales.
- Guarda el archivo en `C:\Users\tu-usuario\.aws\credentials` (asegúrate que el nombre sea solo `credentials`, sin `.txt`).

**En macOS / Linux:**
- Abre la Terminal y ejecuta:
  ```bash
  nano ~/.aws/credentials
  ```
- Copia y pega el siguiente contenido, reemplazando los valores:

  ```
  [default]
  aws_access_key_id = [tu_id_clave]
  aws_secret_access_key = [tu_clave_secreta]
  ```

---

#### **Paso 3 (Opcional): Configura tu región por defecto**

Puedes crear también un archivo llamado `config` en el mismo directorio `.aws` para especificar la región por defecto:

```
[default]
region = us-east-1
```
> **Nota:** Cambia `us-east-1` por la región que corresponda a tus recursos.

---

### **Método 2: Variables de Entorno (Alternativa Rápida)**

Este método es útil para pruebas rápidas o para un uso temporal, pero **no se recomienda** para entornos de producción.

**En Windows (Command Prompt):**
```cmd
set AWS_ACCESS_KEY_ID=[tu_id_clave]
set AWS_SECRET_ACCESS_KEY=[tu_clave_secreta]
```

**En Windows (PowerShell):**
```powershell
$env:AWS_ACCESS_KEY_ID="[tu_id_clave]"
$env:AWS_SECRET_ACCESS_KEY="[tu_clave_secreta]"
```

**En macOS / Linux (Terminal):**
```bash
export AWS_ACCESS_KEY_ID=[tu_id_clave]
export AWS_SECRET_ACCESS_KEY=[tu_clave_secreta]
```
> Las variables de entorno solo persisten en la sesión de terminal actual. Si cierras la ventana, tendrás que volver a ejecutarlas.

---

### **Verificación**

Para verificar que tus credenciales están configuradas correctamente, puedes usar un script de Python simple con boto3. Si el script se ejecuta sin errores de autenticación, ¡estás listo para empezar!

```
import boto3

sts = boto3.client('sts')
print(sts.get_caller_identity())
```

---

**¡Listo! Con estos pasos, tu entorno estará preparado para acceder a los servicios de AWS usando boto3.**