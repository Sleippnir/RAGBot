import fitz
import pandas as pd
import re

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
    article_pattern = re.compile(r'ARTICU(?:LO|L O)?\s*(\d+)°?\W*\s*(.*?)(\n|$)')

    doc = fitz.open(filepath)
    text = ""
    for page in doc:
        text += page.get_text()
    doc.close()

    articles = []
    current_article = None
    lines = text.split('\n')

    # Unir las líneas para manejar los saltos de línea dentro de los párrafos.
    cleaned_text = " ".join(lines).replace("  ", " ").strip()

    # Iterar sobre el texto y encontrar los artículos.
    matches = list(article_pattern.finditer(cleaned_text))
    
    if not matches:
        return []

    for i, match in enumerate(matches):
        article_number = match.group(1).strip()
        article_title = match.group(2).strip().replace(".-", "").replace(":", "")

        # Definir el inicio del contenido del artículo
        content_start_index = match.end()

        # Encontrar el inicio del siguiente artículo
        content_end_index = matches[i+1].start() if i + 1 < len(matches) else len(cleaned_text)

        article_content = cleaned_text[content_start_index:content_end_index].strip()
        
        # Eliminar el texto del siguiente artículo si se coló
        next_article_start_match = article_pattern.search(article_content)
        if next_article_start_match:
            article_content = article_content[:next_article_start_match.start()].strip()

        articles.append({
            'nombre_archivo': filepath,
            'numero_articulo': article_number,
            'titulo_articulo': article_title,
            'contenido_articulo': article_content
        })

    return articles

def main():
    """
    Función principal para procesar los archivos de póliza y generar el CSV.
    """
    # Lista de archivos que se procesarán.
    # El nombre de los archivos debe coincidir con los nombres de los archivos subidos.
    policy_files = ['POL120190177.pdf', 'POL320200071.pdf']

    all_articles_data = []
    
    for file in policy_files:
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
        df.to_csv('articulos_extraidos.csv', index=False)
        print("¡Extracción de artículos completada! El archivo 'articulos_extraidos.csv' ha sido creado.")
    else:
        print("No se extrajeron artículos de los archivos proporcionados.")

if __name__ == "__main__":
    main()
