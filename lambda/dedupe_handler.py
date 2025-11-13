    
import boto3, hashlib, os

s3 = boto3.client('s3')
ddb = boto3.resource('dynamodb')
table = ddb.Table(os.environ['DYNAMO_TABLE'])

def lambda_handler(event, context):
    record = event['Records'][0]
    bucket = record['s3']['bucket']['name']
    key = record['s3']['object']['key']

    tmp_path = f'/tmp/{key.split("/")[-1]}'
    s3.download_file(bucket, key, tmp_path)

    with open(tmp_path, 'rb') as f:
        file_hash = hashlib.sha256(f.read()).hexdigest()

    resp = table.get_item(Key={'hash': file_hash})
    if 'Item' in resp:
        s3.delete_object(Bucket=bucket, Key=key)
        print(f'Duplicate found for {key}, removed.')
    else:
        table.put_item(Item={'hash': file_hash, 's3Key': key})
        print(f'New file stored: {key}')
