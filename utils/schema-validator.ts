import fs from 'fs';
import { validateSchema } from 'playwright-ajv-schema-validator';

// Define the base directory where the JSON schemas are stored
const baseSchemaPath = `./schemas` 

// Validate the API response against the specified JSON schema
export async function validate_Schema(schemaFile: string, response: object){

    // Read the JSON schema from the corresponding file
    const schema = readSchema(schemaFile)

    // Execute the schema validation using AJV
    await validateSchema({},response,schema)
}

// Read and parse a JSON schema file
function readSchema(schemaFile: string) {

    try {

        // Read the schema file synchronously and return its content as a UTF-8 string
        const data = fs.readFileSync(`${baseSchemaPath}/${schemaFile}.json`, 'utf8');

        // Parse the JSON string into a JavaScript object
        return JSON.parse(data)

    } catch (err) {

        // Check whether the caught error is an instance of the Error class
        if(err instanceof Error){

            // Throw a new error with additional context about the schema file reading failure
            throw new Error('Could not read schema file. Error message: ' + err.message )
        }
        
    }

}
