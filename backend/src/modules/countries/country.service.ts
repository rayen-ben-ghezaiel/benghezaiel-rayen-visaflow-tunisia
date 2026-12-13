import { HttpError } from '../../errors/http-error';
import type { CountryInput } from './country.schemas';
import type { CountryRecord, CountryStore } from './country.store';

export class CountryService {
  constructor(private readonly store: CountryStore) {}

  list(): Promise<CountryRecord[]> {
    return this.store.list();
  }

  async get(id: number): Promise<CountryRecord> {
    const country = await this.store.findById(id);
    if (!country) throw HttpError.notFound('Country not found');
    return country;
  }

  create(input: CountryInput): Promise<CountryRecord> {
    return this.store.create(input);
  }

  async update(id: number, input: CountryInput): Promise<CountryRecord> {
    const country = await this.store.update(id, input);
    if (!country) throw HttpError.notFound('Country not found');
    return country;
  }

  async remove(id: number): Promise<void> {
    await this.get(id);
    if ((await this.store.countVisaTypes(id)) > 0) {
      throw HttpError.conflict('Delete or move this country\'s visa types before deleting the country');
    }
    await this.store.delete(id);
  }
}
