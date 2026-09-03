/** Dataset-specific extra validation and rendering for the example app. */
import React from 'react';
import {Form, Table} from 'react-bootstrap';
import {useFormContext, useWatch} from 'react-hook-form';
import {z} from 'zod';
import type {
  Dataset,
  DatasetExtraRenderer,
  DatasetExtraValidator,
} from '@rdsc/research-form-core';

const CREDIT_EXTRA_SCHEMA_KEY = 'creditVariableSelection';
const CURRENT_YEAR = new Date().getFullYear();

const emptyStringToUndefined = (value: unknown) => (value === '' ? undefined : value);

const yearSchema = z.preprocess(
  emptyStringToUndefined,
  z.coerce
    .number({ invalid_type_error: 'Please enter a valid year.' })
    .int('Please enter a whole year.')
    .min(1900, 'The year must not be before 1900.')
    .max(CURRENT_YEAR, `The year must not be after ${CURRENT_YEAR}.`),
);

type CreditVariable = {
  abbreviation: string;
  name: string;
  availableSince: string;
  availableFromYear: number;
};

const CREDIT_VARIABLES: CreditVariable[] = [
  {
    abbreviation: 'LOAN_ID',
    name: 'Loan identifier',
    availableSince: '2012',
    availableFromYear: 2012,
  },
  {
    abbreviation: 'BORROWER_COUNTRY',
    name: 'Borrower country',
    availableSince: '2014',
    availableFromYear: 2014,
  },
  {
    abbreviation: 'COLLATERAL_VALUE',
    name: 'Collateral value',
    availableSince: '2016',
    availableFromYear: 2016,
  },
];

const isVariableAvailableForRange = (
  variable: CreditVariable,
  observationFrom: unknown,
  observationTo: unknown,
) => {
  const toYear = Number(observationTo);

  if (!Number.isFinite(toYear)) return false;

  return toYear >= variable.availableFromYear;
};

const getSelectedVariablesWithoutReason = (values: Record<string, any>) => {
  const selectedVariables = Array.isArray(values.selected_variables)
    ? values.selected_variables
    : [];
  const variableReasons = values.variable_reasons ?? {};

  return selectedVariables.filter(
    (abbreviation) => !String(variableReasons[abbreviation] ?? '').trim(),
  );
};

const CreditExtraSchema = z
  .object({
    observation_from: yearSchema,
    observation_to: yearSchema,
    lending_scope: z.string().min(1, 'Please select which lending should be included.'),
    selected_variables: z.preprocess(
      (value) => value ?? [],
      z.array(z.string()).min(1, 'Please select at least one variable.'),
    ),
    variable_reasons: z.record(z.string()).optional(),
    total_breakdown: z.string().optional(),
  })
  .passthrough()
  .superRefine((values, ctx) => {
    if (values.observation_from > values.observation_to) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Observation period from may not be later than observation period to.',
        path: ['observation_from'],
      });
    }

    CREDIT_VARIABLES.forEach((variable) => {
      const selected = values.selected_variables.includes(variable.abbreviation);
      const available = isVariableAvailableForRange(
        variable,
        values.observation_from,
        values.observation_to,
      );

      if (selected && !available) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `${variable.abbreviation} is not available for the selected period.`,
          path: ['selected_variables'],
        });
      }
    });

    getSelectedVariablesWithoutReason(values).forEach((abbreviation) => {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Please provide a reason for the selected variable.',
        path: ['variable_reasons', abbreviation],
      });
    });
  });

const datasetExtraSchemas: Record<string, z.ZodTypeAny> = {
  [CREDIT_EXTRA_SCHEMA_KEY]: CreditExtraSchema,
};

const getDatasetExtraSchema = (dataset?: Dataset | null) => {
  const schemaKey = dataset?.extraSchemaKey;
  return schemaKey ? datasetExtraSchemas[schemaKey] : undefined;
};

export const addDatasetExtraSchemaIssues = (
  ctx: z.RefinementCtx,
  dataset: Dataset | undefined,
  extra: Record<string, any>,
  basePath: Array<string | number>,
): void => {
  const schema = getDatasetExtraSchema(dataset);
  if (!schema) return;

  const result = schema.safeParse(extra);
  if (result.success) return;

  result.error.issues.forEach((issue) => {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: issue.message,
      path: [...basePath, ...issue.path],
    });
  });
};

export const validateDatasetExtraForModal: DatasetExtraValidator = ({ dataset, values }) => {
  const schema = getDatasetExtraSchema(dataset);
  if (!schema) return [];

  const result = schema.safeParse(values);
  if (result.success) return [];

  return result.error.issues.map((issue) => ({
    path: issue.path.map(String),
    message: issue.message,
  }));
};

const FieldErrorText: React.FC<{ name: string }> = ({ name }) => {
  const {
    formState: { errors },
  } = useFormContext();
  const error = name
    .split('.')
    .reduce((acc: any, key) => (acc ? acc[key] : undefined), errors as any);

  if (!error?.message) return null;

  return <Form.Text className="text-danger d-block">{String(error.message)}</Form.Text>;
};

const CreditVariableSelectionRenderer: DatasetExtraRenderer = () => {
  const { control, register, setValue } = useFormContext();
  const observationFrom = useWatch({ control, name: 'observation_from' });
  const observationTo = useWatch({ control, name: 'observation_to' });
  const selectedVariables = useWatch({ control, name: 'selected_variables' }) ?? [];

  React.useEffect(() => {
    if (!Array.isArray(selectedVariables)) return;

    const nextSelected = selectedVariables.filter((abbreviation) => {
      const variable = CREDIT_VARIABLES.find((item) => item.abbreviation === abbreviation);
      return variable && isVariableAvailableForRange(variable, observationFrom, observationTo);
    });

    if (nextSelected.length !== selectedVariables.length) {
      setValue('selected_variables', nextSelected, { shouldDirty: true, shouldValidate: true });
    }
  }, [observationFrom, observationTo, selectedVariables, setValue]);

  return (
    <div className="mt-3">
      <h6>Variables</h6>
      <Table bordered hover responsive size="sm">
        <thead>
          <tr>
            <th>Selection</th>
            <th>Abbreviation</th>
            <th>Name</th>
            <th>Available since</th>
            <th>Reason for selection / request</th>
          </tr>
        </thead>
        <tbody>
          {CREDIT_VARIABLES.map((variable) => {
            const available = isVariableAvailableForRange(
              variable,
              observationFrom,
              observationTo,
            );
            const selected = Array.isArray(selectedVariables)
              ? selectedVariables.includes(variable.abbreviation)
              : false;

            return (
              <tr
                key={variable.abbreviation}
                className={available ? undefined : 'text-muted opacity-50'}
              >
                <td>
                  <Form.Check
                    type="checkbox"
                    value={variable.abbreviation}
                    disabled={!available}
                    aria-label={`Select ${variable.abbreviation}`}
                    {...register('selected_variables')}
                  />
                </td>
                <td>{variable.abbreviation}</td>
                <td>{variable.name}</td>
                <td>{variable.availableSince}</td>
                <td>
                  <Form.Control
                    size="sm"
                    disabled={!available || !selected}
                    {...register(`variable_reasons.${variable.abbreviation}` as const)}
                  />
                  <FieldErrorText name={`variable_reasons.${variable.abbreviation}`} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
      <FieldErrorText name="selected_variables" />
    </div>
  );
};

const datasetExtraRenderers: Record<string, DatasetExtraRenderer> = {
  [CREDIT_EXTRA_SCHEMA_KEY]: CreditVariableSelectionRenderer,
};

export const resolveDatasetExtraRenderer = (dataset?: Dataset | null) => {
  const rendererKey = dataset?.extraRendererKey;
  return rendererKey ? datasetExtraRenderers[rendererKey] : undefined;
};
