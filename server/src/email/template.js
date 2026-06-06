/**
 * Builds the romantic HTML + plain-text email for a finished date plan.
 * Uses inline styles only (email clients ignore <style> blocks and external CSS).
 */

function formatDate(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function renderPlanEmail(plan) {
  const {
    plannerName,
    partnerName,
    occasion,
    outingDate,
    restaurant,
    city,
    state,
    itinerary = [],
    notes,
  } = plan;

  const location = [city, state].filter(Boolean).join(', ');
  const prettyDate = formatDate(outingDate);

  const itineraryRows = itinerary
    .map(
      (item) => `
      <tr>
        <td style="padding:14px 0;border-bottom:1px solid #efe6da;vertical-align:top;width:96px;">
          <span style="font-family:Georgia,'Times New Roman',serif;font-size:15px;font-weight:700;color:#b23a48;letter-spacing:.02em;">
            ${escapeHtml(item.time || '')}
          </span>
        </td>
        <td style="padding:14px 0 14px 16px;border-bottom:1px solid #efe6da;">
          <div style="font-family:Georgia,'Times New Roman',serif;font-size:17px;color:#1a1714;font-weight:600;">
            ${escapeHtml(item.title || '')}
          </div>
          ${
            item.detail
              ? `<div style="font-family:Helvetica,Arial,sans-serif;font-size:14px;color:#6b6157;margin-top:3px;">${escapeHtml(
                  item.detail
                )}</div>`
              : ''
          }
        </td>
      </tr>`
    )
    .join('');

  const directionsUrl =
    restaurant && restaurant.latitude && restaurant.longitude
      ? `https://www.openstreetmap.org/directions?to=${restaurant.latitude},${restaurant.longitude}`
      : null;

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:#f4ece2;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4ece2;padding:32px 12px;">
      <tr><td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fffdfb;border-radius:18px;overflow:hidden;box-shadow:0 10px 40px rgba(40,20,15,.12);">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#b23a48 0%,#d98c5f 100%);padding:40px 40px 36px;">
              <div style="font-family:Helvetica,Arial,sans-serif;font-size:12px;letter-spacing:.22em;text-transform:uppercase;color:rgba(255,255,255,.82);margin-bottom:12px;">
                ${occasion ? escapeHtml(occasion) : 'A Date, Planned'}
              </div>
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.2;color:#fff;font-weight:700;">
                ${escapeHtml(plannerName)} &amp; ${escapeHtml(partnerName)}
              </div>
              ${
                prettyDate
                  ? `<div style="font-family:Helvetica,Arial,sans-serif;font-size:15px;color:rgba(255,255,255,.9);margin-top:10px;">${escapeHtml(
                      prettyDate
                    )}${location ? ' &middot; ' + escapeHtml(location) : ''}</div>`
                  : location
                  ? `<div style="font-family:Helvetica,Arial,sans-serif;font-size:15px;color:rgba(255,255,255,.9);margin-top:10px;">${escapeHtml(
                      location
                    )}</div>`
                  : ''
              }
            </td>
          </tr>

          <!-- Intro -->
          <tr>
            <td style="padding:34px 40px 8px;">
              <p style="font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#3d352e;margin:0;">
                Hi ${escapeHtml(partnerName)}, ${escapeHtml(
    plannerName
  )} planned something for the two of you. Here's the plan&nbsp;&mdash;
              </p>
            </td>
          </tr>

          ${
            restaurant
              ? `
          <!-- Restaurant -->
          <tr>
            <td style="padding:24px 40px 4px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fbf5ee;border:1px solid #efe1d2;border-radius:14px;">
                <tr><td style="padding:22px 24px;">
                  <div style="font-family:Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#b23a48;margin-bottom:8px;">Reservation</div>
                  <div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;color:#1a1714;font-weight:700;">${escapeHtml(
                    restaurant.name
                  )}</div>
                  ${
                    restaurant.address
                      ? `<div style="font-family:Helvetica,Arial,sans-serif;font-size:14px;color:#6b6157;margin-top:6px;">${escapeHtml(
                          restaurant.address
                        )}</div>`
                      : ''
                  }
                  <div style="margin-top:14px;">
                    ${
                      directionsUrl
                        ? `<a href="${directionsUrl}" style="display:inline-block;font-family:Helvetica,Arial,sans-serif;font-size:13px;font-weight:600;color:#fff;background:#b23a48;text-decoration:none;padding:9px 16px;border-radius:9px;margin-right:8px;">Directions</a>`
                        : ''
                    }
                    ${
                      restaurant.website
                        ? `<a href="${escapeAttr(
                            restaurant.website
                          )}" style="display:inline-block;font-family:Helvetica,Arial,sans-serif;font-size:13px;font-weight:600;color:#b23a48;background:#fff;border:1px solid #e7c9c0;text-decoration:none;padding:9px 16px;border-radius:9px;">Website</a>`
                        : ''
                    }
                  </div>
                </td></tr>
              </table>
            </td>
          </tr>`
              : ''
          }

          ${
            itineraryRows
              ? `
          <!-- Itinerary -->
          <tr>
            <td style="padding:28px 40px 8px;">
              <div style="font-family:Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#b23a48;margin-bottom:6px;">The Evening</div>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${itineraryRows}</table>
            </td>
          </tr>`
              : ''
          }

          ${
            notes
              ? `
          <tr>
            <td style="padding:22px 40px 4px;">
              <div style="font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:16px;line-height:1.6;color:#3d352e;border-left:3px solid #d98c5f;padding-left:16px;">
                ${escapeHtml(notes)}
              </div>
            </td>
          </tr>`
              : ''
          }

          <!-- Footer -->
          <tr>
            <td style="padding:34px 40px 40px;">
              <div style="border-top:1px solid #efe6da;padding-top:20px;font-family:Helvetica,Arial,sans-serif;font-size:12px;color:#9b8f81;line-height:1.6;">
                Planned with care on Dating Planner.<br/>
                Can't wait. &mdash; ${escapeHtml(plannerName)}
              </div>
            </td>
          </tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;

  const text = buildPlainText({
    plannerName,
    partnerName,
    occasion,
    prettyDate,
    location,
    restaurant,
    itinerary,
    notes,
  });

  return { html, text };
}

function buildPlainText({
  plannerName,
  partnerName,
  occasion,
  prettyDate,
  location,
  restaurant,
  itinerary,
  notes,
}) {
  const lines = [];
  lines.push(`${plannerName} & ${partnerName}`);
  if (occasion) lines.push(occasion);
  if (prettyDate) lines.push(prettyDate);
  if (location) lines.push(location);
  lines.push('');
  lines.push(`Hi ${partnerName}, ${plannerName} planned a date for you both.`);
  lines.push('');
  if (restaurant) {
    lines.push(`Reservation: ${restaurant.name}`);
    if (restaurant.address) lines.push(restaurant.address);
    if (restaurant.website) lines.push(restaurant.website);
    lines.push('');
  }
  if (itinerary && itinerary.length) {
    lines.push('The Evening:');
    for (const item of itinerary) {
      lines.push(
        `  ${item.time || ''}  ${item.title || ''}${
          item.detail ? ' — ' + item.detail : ''
        }`
      );
    }
    lines.push('');
  }
  if (notes) {
    lines.push(notes);
    lines.push('');
  }
  lines.push(`Can't wait. — ${plannerName}`);
  return lines.join('\n');
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str = '') {
  return escapeHtml(str).replace(/'/g, '&#39;');
}
