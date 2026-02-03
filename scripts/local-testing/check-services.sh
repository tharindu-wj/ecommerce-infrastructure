#!/bin/bash

# Configuration for LocalStack
export AWS_ACCESS_KEY_ID=test
export AWS_SECRET_ACCESS_KEY=test
export AWS_DEFAULT_REGION=us-east-1
ENDPOINT_URL="http://localhost:4566"

echo "======================================================="
echo "Checking LocalStack Services at $ENDPOINT_URL"
echo "======================================================="

check_service() {
    SERVICE_NAME=$1
    COMMAND=$2
    
    echo -e "\nChecking $SERVICE_NAME..."
    if $COMMAND > /dev/null 2>&1; then
        echo "✅ $SERVICE_NAME is UP"
    else
        echo "❌ $SERVICE_NAME is DOWN or unreachable"
        # Run again to show error
        $COMMAND
    fi
}

# S3
check_service "S3" "aws --endpoint-url=$ENDPOINT_URL s3 ls"

# SQS
check_service "SQS" "aws --endpoint-url=$ENDPOINT_URL sqs list-queues"

# Secrets Manager
check_service "Secrets Manager" "aws --endpoint-url=$ENDPOINT_URL secretsmanager list-secrets"

# SSM
check_service "SSM" "aws --endpoint-url=$ENDPOINT_URL ssm list-documents --max-items 1"

# IAM
check_service "IAM" "aws --endpoint-url=$ENDPOINT_URL iam list-users"

# STS
check_service "STS" "aws --endpoint-url=$ENDPOINT_URL sts get-caller-identity"

# CloudFormation
check_service "CloudFormation" "aws --endpoint-url=$ENDPOINT_URL cloudformation list-stacks"

# Events
check_service "EventBridge" "aws --endpoint-url=$ENDPOINT_URL events list-rules"

# CloudWatch Logs
check_service "CloudWatch Logs" "aws --endpoint-url=$ENDPOINT_URL logs describe-log-groups"

echo -e "\n======================================================="
echo "Done."
echo "======================================================="
