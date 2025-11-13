const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { DynamoDBClient, GetItemCommand, PutItemCommand } = require('@aws-sdk/client-dynamodb');
const fs = require('fs');

const s3 = new S3Client({ region: process.env.AWS_REGION });
const dynamo = new DynamoDBClient({ region: process.env.AWS_REGION });

async function uploadToS3(file) {
  const fileStream = fs.createReadStream(file.path);
  const params = {
    Bucket: process.env.S3_BUCKET,
    Key: file.originalname,
    Body: fileStream,
  };
  await s3.send(new PutObjectCommand(params));
  return { Bucket: params.Bucket, Key: params.Key };
}

async function checkAndStoreHash(hash) {
  try {
    const getParams = {
      TableName: process.env.DYNAMO_TABLE,
      Key: { hash: { S: hash } },
    };
    const data = await dynamo.send(new GetItemCommand(getParams));

    if (data.Item) {
      console.log(`⚠️ Duplicate detected for hash: ${hash}`);
      return true; // Duplicate found
    }

    const putParams = {
      TableName: process.env.DYNAMO_TABLE,
      Item: {
        hash: { S: hash },
        timestamp: { S: new Date().toISOString() },
      },
    };
    await dynamo.send(new PutItemCommand(putParams));
    console.log(`✅ Stored new hash: ${hash}`);
    return false;
  } catch (err) {
    console.error('❌ DynamoDB error:', err);
    throw err;
  }
}

module.exports = { uploadToS3, checkAndStoreHash };
