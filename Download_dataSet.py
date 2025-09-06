import boto3
import os

def download_file_from_s3(bucket_name, s3_file_path, local_destination):
    """
    Descarga un archivo individual desde un bucket de AWS S3 a una ruta local.

    Args:
        bucket_name (str): El nombre del bucket de S3.
        s3_file_path (str): La ruta del archivo dentro del bucket (ej. 'data/dataset.csv').
        local_destination (str): La ruta de destino en el sistema de archivos local.
    """
    # Crea un cliente de S3
    s3_client = boto3.client('s3')

    # Crea la carpeta de destino si no existe
    destination_dir = os.path.dirname(local_destination)
    if destination_dir and not os.path.exists(destination_dir):
        os.makedirs(destination_dir)

    try:
        print(f"Descargando '{s3_file_path}' del bucket '{bucket_name}'...")
        # Usa el método download_file para descargar el archivo
        s3_client.download_file(bucket_name, s3_file_path, local_destination)
        print(f"¡Descarga completada! El archivo se guardó en: {local_destination}")
    except Exception as e:
        print(f"Ocurrió un error durante la descarga: {e}")


def download_folder_from_s3(bucket_name, s3_folder_prefix, local_destination_base):
    """
    Descarga una "carpeta" completa desde un bucket de AWS S3 a una ruta local.

    Args:
        bucket_name (str): El nombre del bucket de S3.
        s3_folder_prefix (str): El prefijo de la "carpeta" en S3 (ej. 'mis-imagenes/').
        local_destination_base (str): La ruta base en el sistema local para guardar los archivos.
    """
    s3_client = boto3.client('s3')

    # Lista todos los objetos (archivos) que comienzan con el prefijo dado
    paginator = s3_client.get_paginator('list_objects_v2')
    pages = paginator.paginate(Bucket=bucket_name, Prefix=s3_folder_prefix)

    downloaded_count = 0
    for page in pages:
        if "Contents" in page:
            for obj in page["Contents"]:
                s3_file_path = obj["Key"]
                
                # Construye la ruta de destino local, manteniendo la estructura de la carpeta
                local_file_path = os.path.join(local_destination_base, s3_file_path)
                
                # Crea la carpeta local para el archivo si no existe
                destination_dir = os.path.dirname(local_file_path)
                if not os.path.exists(destination_dir):
                    os.makedirs(destination_dir)
                
                try:
                    print(f"Descargando '{s3_file_path}'...")
                    s3_client.download_file(bucket_name, s3_file_path, local_file_path)
                    downloaded_count += 1
                except Exception as e:
                    print(f"Error al descargar '{s3_file_path}': {e}")
    
    if downloaded_count > 0:
        print(f"\n¡Descarga de carpeta completada! Total de archivos descargados: {downloaded_count}")
    else:
        print("\nNo se encontraron archivos para descargar en la carpeta especificada.")


# --- Ejemplo de uso ---
# Reemplaza estos valores con los detalles de tu bucket
nombre_del_bucket = 'subset_of_QuePlan_cl_policies'

'''

# Ejemplo de descarga de un solo archivo
print("--- Descargando un solo archivo ---")
ruta_del_archivo_s3 = 'datasets/datos_ejemplo.csv'
ruta_local_de_destino = 'local_data/datos_ejemplo.csv'
download_file_from_s3(nombre_del_bucket, ruta_del_archivo_s3, ruta_local_de_destino)

'''

# Ejemplo de descarga de una carpeta completa
print("\n--- Descargando una carpeta completa ---")
# Asegúrate de que el prefijo termine con '/' para indicar una "carpeta"
ruta_de_carpeta_s3 = 's3://anyoneai-datasets/queplan_insurance/'
ruta_local_de_destino_carpeta = '/Users/michaelaraujo/repos/anyone_AI/proyectoFinal/data'
download_folder_from_s3(nombre_del_bucket, ruta_de_carpeta_s3, ruta_local_de_destino_carpeta)
