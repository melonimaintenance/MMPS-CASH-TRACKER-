-- Seeds the fixed service categories carried over from the old app's CATS array.
insert into job_categories (id, label, color, sort_order) values
  ('mowing',       'Mowing',                 '#2ECC71', 1),
  ('landscaping',  'Landscaping',             '#1ABC9C', 2),
  ('maintenance',  'Property Maintenance',    '#3498DB', 3),
  ('pressure',     'Pressure Cleaning',       '#5DADE2', 4),
  ('handyman',     'Handyman',                '#F39C12', 5),
  ('other',        'Other',                   '#95A5A6', 6)
on conflict (id) do update set
  label = excluded.label,
  color = excluded.color,
  sort_order = excluded.sort_order;
