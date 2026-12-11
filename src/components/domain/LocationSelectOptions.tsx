import React from 'react';
import { useI18n } from '../../context/I18nContext';
import { MINYA_LOCATIONS } from '../../data/taxonomy';

interface LocationSelectOptionsProps {
  includeAll?: boolean;
  allLabel?: string;
}

export const LocationSelectOptions: React.FC<LocationSelectOptionsProps> = ({
  includeAll = true,
  allLabel,
}) => {
  const { t, pick } = useI18n();
  const cities = MINYA_LOCATIONS.filter((l) => l.type === 'city' || l.type === 'new_city');
  const markazes = MINYA_LOCATIONS.filter((l) => l.type === 'markaz');

  return (
    <>
      {includeAll && <option value="all">{allLabel ?? t.locationTypes.all}</option>}
      <optgroup label={t.locationTypes.citiesGroup}>
        {cities.map((loc) => (
          <option key={loc.id} value={loc.id}>
            {pick(loc.name)}
          </option>
        ))}
      </optgroup>
      <optgroup label={t.locationTypes.markazesGroup}>
        {markazes.map((loc) => (
          <option key={loc.id} value={loc.id}>
            {pick(loc.name)}
          </option>
        ))}
      </optgroup>
    </>
  );
};
