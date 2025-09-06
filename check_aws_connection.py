import boto3

try:
    # Crea un cliente de S3
    s3_client = boto3.client('s3')

    # Intenta listar los buckets
    response = s3_client.list_buckets()

    print("¡Conexión exitosa a AWS! Tus credenciales están funcionando.")
    print("Buckets existentes:")
    for bucket in response['Buckets']:
        print(f"  - {bucket['Name']}")

except Exception as e:
    print("Error: No se pudo conectar a AWS. Posibles causas:")
    print("1. Tus credenciales no están configuradas correctamente.")
    print("2. Las credenciales no tienen permisos para listar buckets.")
    print("\nDetalles del error:")
    print(e)
