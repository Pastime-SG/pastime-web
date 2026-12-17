import React from 'react';
import '@testing-library/jest-dom';

import { renderWithProviders as render, testingLibrary } from '../../../../util/testHelpers';

import SectionListings from './SectionListings';

const { screen } = testingLibrary;

global.ResizeObserver = class {
  observe() {}
  disconnect() {}
};

const renderSection = sectionData =>
  render(
    <SectionListings
      sectionId="pop-ups"
      sectionType="listings"
      title={{ fieldType: 'heading2', content: 'Pop-Ups' }}
      description={{ fieldType: 'paragraph', content: "Blink and You'll Miss It" }}
      options={{
        featuredListings: {
          onFetchFeaturedListings: () => null,
          getListingEntitiesById: () => [],
          parentPage: 'landing-page',
          featuredListingData: { 'pop-ups': sectionData },
        },
      }}
      allSections={[]}
    />
  );

describe('SectionListings', () => {
  it('hides the section when it has no listings', () => {
    renderSection({ fetched: true, inProgress: false, listingIds: [] });
    expect(screen.queryByText("Blink and You'll Miss It")).not.toBeInTheDocument();
  });

  it('shows the section while its listings are loading', () => {
    renderSection({ fetched: false, inProgress: true });
    expect(screen.getByText("Blink and You'll Miss It")).toBeInTheDocument();
  });
});
