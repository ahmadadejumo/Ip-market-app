import React from 'react';
import { render } from '@testing-library/react-native';
import IPCard from '../../src/components/IPCard';
import { mockIPData } from '../../__mocks__/mockData';

describe('IPCard Component', () => {
  it('renders correctly with valid data', () => {
    const { getByText } = render(<IPCard data={mockIPData} />);

    expect(getByText('IP: 8.8.8.8')).toBeTruthy();
    expect(getByText('Mountain View, California, United States')).toBeTruthy();
    expect(getByText('ISP: Google LLC')).toBeTruthy();
    expect(getByText(/America\/Los_Angeles/)).toBeTruthy();
  });

  it('renders null when no data provided', () => {
    const { toJSON } = render(<IPCard data={undefined} />);
    expect(toJSON()).toBeNull();
  });

  it('handles missing optional fields', () => {
    const minimalData = { ip: '1.1.1.1' };
    const { getByText } = render(<IPCard data={minimalData} />);

    expect(getByText('IP: 1.1.1.1')).toBeTruthy();
    expect(getByText('Unknown location')).toBeTruthy();
    expect(getByText('ISP: Unknown ISP')).toBeTruthy();
  });

  it('formats timezone correctly with UTC offset', () => {
    const { getByText } = render(<IPCard data={mockIPData} />);
    expect(getByText('America/Los_Angeles (-08:00)')).toBeTruthy();
  });

  it('displays local time when available', () => {
    const { getByText } = render(<IPCard data={mockIPData} />);
    expect(getByText(/Local time:/)).toBeTruthy();
  });
});
