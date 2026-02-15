import { defineConfig } from 'orval';

export default defineConfig({
  hrms: {
    input: {
      target: './openapi.yaml',
    },
    output: {
      mode: 'tags-split', // Split by feature: employees, payroll, leave, etc.
      // schemas: 'src/api/models',
      client: 'react-query',
      httpClient: 'axios',
      target: 'src/api/endpoints',
      mock: true,
      prettier: true,
      override: {
        // useTypeOverInterfaces: true,
        mutator: {
          path: './src/api/client/axios-instance.ts',
          name: 'customInstance',
        },
        query: {
          useQuery: true,
// useInfinite: true,
// useInfiniteQueryParam: 'cursor', // For pagination
          options: {
            staleTime: 60_000, // HR data doesn't change every second
            retry: 1,
          },
        },
      },
    },
  },
  // Separate Zod schema generation (great for forms + validation)
  hrmsZod: {
    input: {
      target: './openapi.yaml',
    },
    output: {
      mode: 'tags-split',
      client: 'zod',
      target: 'src/api/schemas',
      fileExtension: '.zod.ts',
      prettier: true,
    },
  },
});
