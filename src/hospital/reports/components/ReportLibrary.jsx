/* eslint-disable react/prop-types */
import { useState } from 'react';
import {
  checkReportAvailability,
  REPORT_LIBRARY_CATALOG,
} from '../../../shared/services/hospitalReportService';
import ReportCard from './ReportCard';

const LIB_CATEGORIES = ['All', 'Patients', 'Appointments', 'Doctors', 'Financial', 'Recruitment'];

const ReportLibrary = ({
  datasets,
  generatedHistory = [],
  onGenerateFromDef,
  onExportFromDef,
}) => {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const visibleReports = REPORT_LIBRARY_CATALOG.filter(
    (item) => selectedCategory === 'All' || item.category === selectedCategory
  );

  const findLastGeneratedDate = (def) => {
    const match = generatedHistory.find(
      (r) =>
        r.title === def.title ||
        r.category === def.category
    );
    return match?.date || '';
  };

  return (
    <section id="report-library-section" className="hp-rep-domain-section" aria-label="Report library">
      <div className="hp-rep-section-banner">
        <div>
          <h2>
            <span className="material-symbols-outlined">library_books</span>
            Hospital Report Library
          </h2>
          <p>
            One-click operational reports connected directly to live hospital modules.
          </p>
        </div>

        <div className="hp-rep-group-switch" role="tablist" aria-label="Report library categories">
          {LIB_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              className={`hp-rep-group-btn ${selectedCategory === cat ? 'is-active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="hp-rep-library-grid">
        {visibleReports.map((def) => {
          const availability = checkReportAvailability(def, datasets);
          return (
            <ReportCard
              key={def.id}
              reportDef={def}
              availability={availability}
              lastGeneratedDate={findLastGeneratedDate(def)}
              onGenerate={onGenerateFromDef}
              onExportFormat={onExportFromDef}
            />
          );
        })}
      </div>
    </section>
  );
};

export default ReportLibrary;
