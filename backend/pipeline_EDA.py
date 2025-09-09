import os
import re
import pandas as pd
import fitz  # PyMuPDF
import json
from datetime import datetime

# Asume que los archivos PDF están en esta carpeta
PDF_FOLDER = 'data/queplan_insurance/'
# El archivo CSV de salida donde se guardarán los resultados
OUTPUT_CSV = 'polizas_estructuradas.csv'

def extract_text_from_pdf(pdf_path: str) -> str:
    """
    Extrae todo el texto de un archivo PDF usando PyMuPDF.
    
    Args:
        pdf_path: Ruta al archivo PDF.

    Returns:
        Una cadena de texto con el contenido completo del PDF.
    """
    try:
        doc = fitz.open(pdf_path)
        text = ""
        for page in doc:
            text += page.get_text()
        return text
    except Exception as e:
        print(f"Error al leer el archivo {pdf_path}: {e}")
        return ""

def structure_policy_data(text: str, filename: str) -> dict:
    """
    Estructura la información de una póliza de seguros a partir de texto plano.
    
    Esta es una implementación simple con Regex. En una aplicación real,
    se podría usar un LLM o un modelo de PNL más sofisticado.

    Args:
        text: El texto extraído de una póliza de seguros.
        filename: El nombre del archivo original para usar como identificador.

    Returns:
        Un diccionario con los datos estructurados.
    """
    # Regex para buscar el número de póliza, asumiendo un formato conocido.
    # Por ejemplo, 'POL' seguido de 12 dígitos.
    policy_number_match = re.search(r'POL(\d{12})', text)
    policy_number = policy_number_match.group(0) if policy_number_match else 'Desconocido'

    # Puedes agregar más patrones de Regex aquí
    # premium_match = re.search(r'Prima anual: \$(\d+)', text)
    # premium = premium_match.group(1) if premium_match else None
    
    # Aquí es donde podrías usar un LLM para extraer información de forma más flexible.
    # Ejemplo de cómo se vería la lógica (sin la llamada real a la API):
    # try:
    #     response = llm_api_call(f"Extrae los campos de esta póliza en JSON: {text}")
    #     structured_data = json.loads(response)
    # except Exception as e:
    #     structured_data = {}

    # Por ahora, devolvemos un diccionario simple con la información que encontramos.
    return {
        'nombre_archivo': filename,
        'numero_poliza': policy_number,
        'longitud_texto': len(text),
        'fecha_procesamiento': datetime.now().isoformat()
    }

def run_eda_pipeline():
    """
    Ejecuta el pipeline de EDA completo: extracción y estructuración.
    """
    # Lista para almacenar los datos estructurados de cada póliza
    structured_data_list = []

    if not os.path.exists(PDF_FOLDER):
        print(f"Error: La carpeta '{PDF_FOLDER}' no fue encontrada.")
        print("Por favor, asegúrate de que los PDFs están ahí.")
        return

    # Itera sobre todos los archivos en la carpeta de PDFs
    for filename in os.listdir(PDF_FOLDER):
        if filename.endswith(".pdf"):
            pdf_path = os.path.join(PDF_FOLDER, filename)
            
            # Fase 1: Extracción y Limpieza de Texto
            print(f"Procesando archivo: {filename}")
            text_content = extract_text_from_pdf(pdf_path)
            
            # Fase 2: Estructuración de Datos
            if text_content:
                structured_data = structure_policy_data(text_content, filename)
                structured_data_list.append(structured_data)
                print(f" -> Datos extraídos para la póliza: {structured_data['numero_poliza']}")

    # Convertir la lista de diccionarios en un DataFrame de Pandas
    if structured_data_list:
        df = pd.DataFrame(structured_data_list)
        # Guardar el DataFrame en un archivo CSV
        df.to_csv(OUTPUT_CSV, index=False)
        print(f"\n¡Pipeline completado! Resultados guardados en '{OUTPUT_CSV}'.")
    else:
        print("\nNo se pudo procesar ninguna póliza. Verifica los archivos PDF.")

# Ejecuta el pipeline
if __name__ == "__main__":
    run_eda_pipeline()
