import { HttpError } from '../../errors/http-error';
import type { CountryStore } from '../countries/country.store';
import type { VisaTypeInput, VisaTypeQuery } from './visa-type.schemas';
import type { VisaTypeRecord, VisaTypeStore } from './visa-type.store';

export class VisaTypeService {
  constructor(
    private readonly store: VisaTypeStore,
    private readonly countries: CountryStore,
  ) {}

  list(query: VisaTypeQuery): Promise<VisaTypeRecord[]> {
    return this.store.list(query);
  }

  async get(id: number): Promise<VisaTypeRecord> {
    const visaType = await this.store.findById(id);
    if (!visaType) throw HttpError.notFound('Visa type not found');
    return visaType;
  }

  async create(input: VisaTypeInput): Promise<VisaTypeRecord> {
    await this.assertCountryExists(input.countryId);
    return this.store.create(input);
  }

  async update(id: number, input: VisaTypeInput): Promise<VisaTypeRecord> {
    await this.assertCountryExists(input.countryId);
    const visaType = await this.store.update(id, input);
    if (!visaType) throw HttpError.notFound('Visa type not found');
    return visaType;
  }

  async remove(id: number): Promise<void> {
    await this.get(id);
    await this.store.delete(id);
  }

  private async assertCountryExists(countryId: number): Promise<void> {
    if (!(await this.countries.findById(countryId))) {
      throw HttpError.badRequest('The selected country does not exist');
    }
  }
}
