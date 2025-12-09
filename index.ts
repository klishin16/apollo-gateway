import {ApolloServer} from '@apollo/server';
import {startStandaloneServer} from '@apollo/server/standalone';
import {ApolloGateway, IntrospectAndCompose, RemoteGraphQLDataSource} from '@apollo/gateway';

class AuthenticatedDataSource extends RemoteGraphQLDataSource {

    willSendRequest({request, context}: { request: any, context: any }) {

        // Pass the user's id from the context to each subgraph

        // as a header called `user-id`

        // request.http.headers.set('user-id', context.userId);
        if (context.token) {
            request.http?.headers.set('Authorization', context.token);
        }
    }

}

// Initialize an ApolloGateway instance and pass it
// the supergraph schema as a string
// highlight-start
const gateway = new ApolloGateway({
    supergraphSdl: new IntrospectAndCompose({
        subgraphs: [
            {
                name: 'user', url: 'http://localhost:8012/graphql',
            },
            {
                name: 'support', url: 'http://localhost:8014/graphql'
            }
        ]
    }),
    buildService({name, url}) {
        return new AuthenticatedDataSource({url});
    },
});
// highlight-end

// Pass the ApolloGateway to the ApolloServer constructor
// highlight-start
const server = new ApolloServer({
    gateway,
});

// highlight-end

async function bootstrap() {
    const {url} = await startStandaloneServer(server, {

        context: async ({req}) => {
            const token = req.headers.authorization || '';
            return {token};
        }
    })
    console.log(`🚀  Server ready at ${url}`);
}

bootstrap();