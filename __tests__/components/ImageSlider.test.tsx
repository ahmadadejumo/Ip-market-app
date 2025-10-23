import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import ImageSlider from '../../src/components/ImageSlider';
import { mockImages } from '../../__mocks__/mockData';

describe('ImageSlider Component', () => {
  const mockOnSelect = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all images', () => {
    const { getByTestId } = render(<ImageSlider images={mockImages} onSelect={mockOnSelect} />);

    mockImages.forEach((_, index) => {
      expect(getByTestId(`image-${index}`)).toBeTruthy();
    });
  });

  it('calls onSelect with correct URI when image is pressed', () => {
    const { getByTestId } = render(<ImageSlider images={mockImages} onSelect={mockOnSelect} />);

    fireEvent.press(getByTestId('image-0'));
    expect(mockOnSelect).toHaveBeenCalledWith(mockImages[0]);
  });

  it('renders empty list when no images provided', () => {
    const { root } = render(<ImageSlider images={[]} onSelect={mockOnSelect} />);
    expect(root).toBeTruthy();
  });
});
