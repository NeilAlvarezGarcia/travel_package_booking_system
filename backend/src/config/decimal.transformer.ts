import { ValueTransformer } from 'typeorm';

export const DecimalTransformer: ValueTransformer = {
  to(value: any): any {
    return value == null ? value : String(value);
  },
  from(value: any): any {
    return value == null ? value : parseFloat(value);
  },
};
