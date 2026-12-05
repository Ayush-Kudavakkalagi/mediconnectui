/* eslint-disable react/prop-types */
import { GlassCard } from '../../../shared/components/ui-elements';
import { FormInput, FormSelect } from '../../../shared/components/formelements';
import {
  CURRENCIES,
  DATE_FORMATS,
  LANDING_PAGES,
  LANGUAGES,
  TIMEZONES,
  WEEK_DAYS,
} from '../../../shared/services/hospitalSettingsService';

const GeneralSettings = ({ general = {}, errors = {}, onChange }) => {
  const setVal = (key, val) => onChange({ ...general, [key]: val });

  return (
    <div className="hp-set-section-stack">
      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Hospital Localization &amp; Display</h3>
            <p>Configure portal display conventions, time zone, currency, and calendar defaults.</p>
          </div>
        </div>

        <div className="hp-set-form-grid">
          <FormInput
            id="setGenDisplayName"
            label="Hospital Display Name *"
            icon="apartment"
            value={general.displayName || ''}
            onChange={(e) => setVal('displayName', e.target.value)}
            error={errors['general.displayName']}
          />
          <FormSelect
            id="setGenLang"
            label="Default Language"
            icon="translate"
            value={general.language}
            options={LANGUAGES}
            onChange={(e) => setVal('language', e.target.value)}
          />
          <FormSelect
            id="setGenTz"
            label="Time Zone"
            icon="public"
            value={general.timezone}
            options={TIMEZONES}
            onChange={(e) => setVal('timezone', e.target.value)}
          />
          <FormSelect
            id="setGenDateFmt"
            label="Date Format"
            icon="calendar_today"
            value={general.dateFormat}
            options={DATE_FORMATS}
            onChange={(e) => setVal('dateFormat', e.target.value)}
          />
          <FormSelect
            id="setGenTimeFmt"
            label="Time Format"
            icon="schedule"
            value={general.timeFormat}
            options={['12-hour', '24-hour']}
            onChange={(e) => setVal('timeFormat', e.target.value)}
          />
          <FormSelect
            id="setGenCurrency"
            label="Currency"
            icon="payments"
            value={general.currency}
            options={CURRENCIES}
            onChange={(e) => setVal('currency', e.target.value)}
          />
          <FormSelect
            id="setGenWeekStart"
            label="Week Start Day"
            icon="date_range"
            value={general.weekStartDay}
            options={WEEK_DAYS}
            onChange={(e) => setVal('weekStartDay', e.target.value)}
          />
        </div>
      </GlassCard>

      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Regional Preferences</h3>
            <p>Regional operating defaults used across new forms and reporting templates.</p>
          </div>
        </div>

        <div className="hp-set-form-grid">
          <FormInput
            id="setGenCountry"
            label="Country"
            icon="flag"
            value={general.country || ''}
            onChange={(e) => setVal('country', e.target.value)}
          />
          <FormInput
            id="setGenState"
            label="State / Province"
            icon="map"
            value={general.state || ''}
            onChange={(e) => setVal('state', e.target.value)}
          />
          <FormInput
            id="setGenCity"
            label="City"
            icon="location_city"
            value={general.city || ''}
            onChange={(e) => setVal('city', e.target.value)}
          />
          <FormInput
            id="setGenPostal"
            label="Postal / PIN Code"
            icon="markunread_mailbox"
            value={general.postalCode || ''}
            onChange={(e) => setVal('postalCode', e.target.value)}
          />
        </div>
      </GlassCard>

      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>General Application Preferences</h3>
            <p>Default workspace landing view, table page size, and analytics defaults.</p>
          </div>
        </div>

        <div className="hp-set-form-grid">
          <FormSelect
            id="setGenLanding"
            label="Default Landing Page"
            icon="home"
            value={general.defaultLandingPage}
            options={LANDING_PAGES}
            onChange={(e) => setVal('defaultLandingPage', e.target.value)}
          />
          <FormSelect
            id="setGenPageSize"
            label="Default Pagination Size"
            icon="format_list_numbered"
            value={general.defaultPageSize}
            options={[
              { value: '6', label: '6 rows / cards' },
              { value: '8', label: '8 rows / cards' },
              { value: '12', label: '12 rows / cards' },
              { value: '20', label: '20 rows / cards' },
            ]}
            onChange={(e) => setVal('defaultPageSize', e.target.value)}
          />
          <FormSelect
            id="setGenDashRange"
            label="Default Dashboard Date Range"
            icon="date_range"
            value={general.defaultDashboardRange}
            options={[
              { value: 'today', label: 'Today' },
              { value: '7d', label: 'Last 7 Days' },
              { value: '30d', label: 'Last 30 Days' },
              { value: '3m', label: 'Last 3 Months' },
            ]}
            onChange={(e) => setVal('defaultDashboardRange', e.target.value)}
          />
        </div>

        <div className="hp-set-toggle-row is-disabled">
          <div>
            <strong>Enable Maintenance Mode</strong>
            <small>Server-wide maintenance lockout requires backend API deployment (currently unsupported).</small>
          </div>
          <span className="hp-set-tag-muted">Backend Required</span>
        </div>
      </GlassCard>
    </div>
  );
};

export default GeneralSettings;
