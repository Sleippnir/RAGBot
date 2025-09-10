# Instrucciones para uso de archivos de datos

## Ubicación de archivos necesarios

Para que el sistema funcione correctamente, debes colocar los archivos de pólizas en la carpeta:

```
data/queplan_insurance/
```

En esta carpeta deben estar los archivos PDF de las pólizas, por ejemplo:
- `POL120190177.pdf`
- `POL320130223.pdf`
- ...

El procesamiento de estos archivos se realiza mediante los scripts dentro de:

```
backend/data_ingestion/
```

Asegúrate de que los archivos PDF estén en la ruta indicada antes de ejecutar los scripts.

## Resultado del procesamiento

Los resultados generados por el procesamiento se guardan automáticamente en:

```
data/structure_data/
```

En esta carpeta encontrarás archivos como:
- `articulos_extraidos.csv`
- `polizas_estructuradas.csv`

Estos archivos contienen la información extraída y estructurada a partir de las pólizas ingresadas.

---

**Resumen del flujo:**

1. Coloca los archivos PDF en `data/queplan_insurance/`.
2. Ejecuta los scripts de extracción y procesamiento en `backend/data_ingestion/`.
3. Revisa los resultados en `data/structure_data/`.

**¡Recuerda!**  
Si la carpeta `data/queplan_insurance` no contiene los archivos necesarios, el sistema no podrá funcionar correctamente.