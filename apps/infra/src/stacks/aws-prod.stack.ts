import { Stack, StackProps } from 'aws-cdk-lib';
import { Construct } from 'constructs';

export class AwsProdStack extends Stack {
    constructor(scope: Construct, id: string, props?: StackProps) {
        super(scope, id, props);
        // TODO: Implement AWS resources for creation
    }
}
