import fitz
import pandas as pd
import re
import os

def extract_articles_from_pdf(filepath):
    """
    Extrae los artículos numerados de un archivo PDF de póliza.

    Args:
        filepath (str): La ruta al archivo PDF.

    Returns:
        list: Una lista de diccionarios, donde cada diccionario representa un artículo
              con su título y contenido.
    """
    # Expresión regular para encontrar "ARTÍCULO X°:" o "ARTICULO X°.-" y
    # capturar el número y el título del artículo.
    article_pattern = re.compile(r'ARTICU(?:LO|L O)?\s*(\d+)°?\W*\s*([\S\s]*?)(\nARTICU(?:LO|L O)|\Z)', re.MULTILINE | re.IGNORECASE)

    doc = fitz.open(filepath)
    text = ""
    for page in doc:
        text += page.get_text()
    doc.close()

    articles = []
    
    # Pre-procesar el texto para una mejor detección de artículos.
    text = re.sub(r'(\d+°)\s*:', r'\1:', text) # Normalizar "ARTICULO 1° :" a "ARTICULO 1°:"
    text = text.replace("ARTICULO", "ARTÍCULO") # Estandarizar la tilde
    
    # La expresión regular principal para los artículos
    matches = list(re.finditer(r'ARTÍCULO\s*(\d+)°?\.?\W*\s*([\s\S]*?)(?=ARTÍCULO\s*\d+°?\.?\W*|\Z)', text, re.MULTILINE))

    for match in matches:
        article_number = match.group(1).strip()
        # Encontrar el título del artículo
        content_after_number = match.group(2).strip()
        title_match = re.search(r'^\s*([^\n\r]+)', content_after_number)
        article_title = title_match.group(1).strip() if title_match else ""

        # Contenido del artículo, eliminando el título
        article_content = content_after_number[len(article_title):].strip()
        
        # Corrección de títulos mal parseados
        if len(article_title.split()) > 6 and "cobertura" not in article_title.lower() and "reglas" not in article_title.lower():
            article_title = "" # Reiniciar si parece ser parte del contenido

        articles.append({
            'nombre_archivo': os.path.basename(filepath),
            'numero_articulo': article_number,
            'titulo_articulo': article_title.replace(".-", "").replace(":", ""),
            'contenido_articulo': article_content
        })

    return articles

def main():
    """
    Función principal para procesar los archivos de póliza y generar el CSV.
    """
    # Lista de los nombres de todos los archivos subidos
    policy_files = [
        'data/queplan_insurance/POL120190177.pdf',
        'data/queplan_insurance/POL320130223.pdf',
        'data/queplan_insurance/POL320150503.pdf',
        'data/queplan_insurance/POL320200214.pdf',
        'data/queplan_insurance/POL320180100.pdf',
        'data/queplan_insurance/POL320210210.pdf',
        'data/queplan_insurance/POL320190074.pdf',
        'data/queplan_insurance/POL320200071.pdf',
        'data/queplan_insurance/POL320210063.pdf',
        'data/queplan_insurance/polizas_estructuradas.csv'  # Ignorar este archivo ya que no es un PDF
    ]

    all_articles_data = []
    
    for file in policy_files:
        if file.endswith('.pdf'):
            print(f"Procesando {file}...")
            try:
                articles = extract_articles_from_pdf(file)
                all_articles_data.extend(articles)
            except Exception as e:
                print(f"Error procesando {file}: {e}")

    if all_articles_data:
        df = pd.DataFrame(all_articles_data)
        # Limpiar el contenido de los artículos para evitar problemas con CSV
        df['contenido_articulo'] = df['contenido_articulo'].str.replace('\n', ' ').replace('\r', ' ')
        df.to_csv('data/structure_data/articulos_extraidos.csv', index=False, encoding='utf-8')
        print("¡Extracción de artículos completada! El archivo 'articulos_extraidos.csv' ha sido creado.")
    else:
        print("No se extrajeron artículos de los archivos proporcionados.")

if __name__ == "__main__":
    main()
