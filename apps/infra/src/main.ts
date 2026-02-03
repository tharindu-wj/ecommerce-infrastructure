import { App } from 'aws-cdk-lib';
import { LocalStackDependenciesStack } from './stacks/local-stack-dependencies.stack';

const app = new App();

// Target context: 'local' | 'aws'
const target = app.node.tryGetContext('target') || 'local';

console.log(`Synthesizing stack for target: ${target}`);

if (target === 'local') {
    new LocalStackDependenciesStack(app, 'LocalStackDependenciesStack', {
        env: { account: '000000000000', region: 'us-east-1' }, // LocalStack default
    });
} else {
    // AwsProdStack will go here
    console.log('AWS target selected - Stack not implemented yet');
}
