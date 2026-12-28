const records = [
  [
    'Unable to access the analytics dashboard',
    'The analytics dashboard shows a loading spinner indefinitely after signing in. This affects Chrome and Firefox. Other pages work as expected.',
    'Olivia Rhye',
    'olivia@example.com',
    'Technical',
    'urgent',
    'open',
    'Jamie Chen',
    0.3,
  ],
  [
    'Update billing details for our workspace',
    'We need to update the billing contact and company address before the next invoice is generated. Please confirm the changes once complete.',
    'Phoenix Baker',
    'phoenix@example.com',
    'Billing',
    'medium',
    'in_progress',
    'Alex Morgan',
    1.5,
  ],
  [
    'Add a dark mode option',
    'Our team often works in the evening. A dark appearance setting would make the workspace more comfortable to use in low-light environments.',
    'Lana Steiner',
    'lana@example.com',
    'Feature request',
    'low',
    'open',
    '',
    3,
  ],
  [
    'Email notifications are arriving twice',
    'Every ticket update generates two identical email notifications. This started yesterday and affects all members of our workspace.',
    'Demi Wilkinson',
    'demi@example.com',
    'Technical',
    'high',
    'in_progress',
    'Sam Taylor',
    5,
  ],
  [
    'Help with inviting new team members',
    'We are onboarding three teammates this week. Can you walk us through the invitation process and explain the available workspace roles?',
    'Drew Cano',
    'drew@example.com',
    'General',
    'medium',
    'resolved',
    'Jamie Chen',
    8,
  ],
  [
    'Export report is missing recent data',
    'The exported CSV does not include records from the past 24 hours, even though the dashboard shows them. Please investigate the export date filter.',
    'Natali Craig',
    'natali@example.com',
    'Technical',
    'high',
    'open',
    'Alex Morgan',
    12,
  ],
  [
    'Request a copy of last month’s invoice',
    'Our finance team needs a PDF copy of the previous invoice for their records. Please send it to the billing contact on the account.',
    'Orlando Diggs',
    'orlando@example.com',
    'Billing',
    'low',
    'resolved',
    'Sam Taylor',
    22,
  ],
  [
    'Mobile navigation menu is not responding',
    'The navigation menu does not open on an iPhone in Safari. Tapping the menu icon has no effect. The desktop layout is working normally.',
    'Andi Lane',
    'andi@example.com',
    'Technical',
    'high',
    'open',
    '',
    27,
  ],
  [
    'Set up a new project workspace',
    'We would like guidance on organizing a new project workspace for our customer success team, including recommended categories and initial settings.',
    'Kate Morrison',
    'kate@example.com',
    'General',
    'medium',
    'in_progress',
    'Jamie Chen',
    32,
  ],
  [
    'Keyboard shortcuts for ticket navigation',
    'It would be useful to move between tickets using the keyboard and open the new ticket form with a shortcut. Please consider this for a future release.',
    'Noah Williams',
    'noah@example.com',
    'Feature request',
    'low',
    'open',
    '',
    45,
  ],
  [
    'Account timezone preference not saved',
    'After changing my timezone in settings, it reverts to the default on the next visit. The preference should persist between sessions.',
    'Ava Thompson',
    'ava@example.com',
    'Technical',
    'medium',
    'resolved',
    'Alex Morgan',
    51,
  ],
  [
    'Clarify the workspace usage limits',
    'Could you explain how ticket limits are calculated for our workspace and when the monthly allowance resets? We are planning our support coverage.',
    'Leo Wilson',
    'leo@example.com',
    'General',
    'low',
    'resolved',
    'Sam Taylor',
    70,
  ],
];

export function seedData() {
  return records.map(
    (
      [title, description, requester, email, category, priority, status, assignee, hours],
      index,
    ) => {
      const createdAt = new Date(Date.now() - hours * 3600_000);
      const activity = [{ message: 'Ticket created', kind: 'event', createdAt }];
      if (assignee)
        activity.push({
          message: `Assigned to ${assignee}`,
          kind: 'event',
          createdAt: new Date(createdAt.getTime() + 60_000),
        });
      if (status !== 'open')
        activity.push({
          message: `Status changed to ${status === 'resolved' ? 'Resolved' : 'In progress'}`,
          kind: 'event',
          createdAt: new Date(createdAt.getTime() + 120_000),
        });
      if (index === 1)
        activity.push({
          message:
            'Confirmed the new billing contact with the requester. Waiting for the updated address.',
          kind: 'note',
          createdAt: new Date(createdAt.getTime() + 180_000),
        });
      return {
        number: 1012 - index,
        title,
        description,
        requester,
        email,
        category,
        priority,
        status,
        assignee,
        activity,
        createdAt,
        updatedAt: activity.at(-1).createdAt,
      };
    },
  );
}
