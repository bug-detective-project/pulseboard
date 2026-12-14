-- The sample data of Harbor & Pine Supply: two years of sales that end on the app's day.
--
-- seed.ts runs this file in one transaction after setting three values: pulseboard.today (the
-- app's day, YYYY-MM-DD), pulseboard.sales (how many sales) and pulseboard.names (the lists of
-- names.ts, as JSON). Nothing here calls random(): every choice comes from a row's position, so
-- every reset gives the same data, on any computer.

-- A number from 0 to 4294967295 for a position and a salt; the same inputs give the same number.
create or replace function pg_temp.mix(n bigint, salt integer) returns bigint
language sql immutable
as $$ select ('x' || substr(md5(salt || ':' || n), 1, 8))::bit(32)::bigint $$;

create temporary table seed_input on commit drop as
select current_setting('pulseboard.today')::date as today,
       current_setting('pulseboard.sales')::integer as sales,
       current_setting('pulseboard.names')::jsonb as names;

insert into regions (name)
select r.name
from seed_input i
cross join lateral jsonb_array_elements_text(i.names -> 'regions') with ordinality as r (name, position)
order by r.position;

insert into sellers (name, region_id)
select s.name, r.id
from seed_input i
cross join regions r
cross join lateral jsonb_array_elements_text(i.names -> 'sellers' -> r.name) with ordinality as s (name, position)
order by r.id, s.position;

-- The customers of the approved screens come first, with their owners.
insert into customers (company, contact, city, state, owner_id)
select c.customer ->> 'company', c.customer ->> 'contact', c.customer ->> 'city', c.customer ->> 'state', s.id
from seed_input i
cross join lateral jsonb_array_elements(i.names -> 'mockCustomers') with ordinality as c (customer, position)
join sellers s on s.name = c.customer ->> 'owner'
order by c.position;

-- The rest of each region's customers, shared among its sellers: the first seller of a region
-- looks after the most (weights n + 2, n + 1, ..., 3 for n sellers).
with mock as (
  select s.region_id, count(*) as customers
  from customers c
  join sellers s on s.id = c.owner_id
  group by s.region_id
),
sizes as (
  select r.id as region_id, (i.names -> 'customersByRegion' ->> r.name)::integer - coalesce(m.customers, 0) as generated
  from seed_input i
  cross join regions r
  left join mock m on m.region_id = r.id
),
weighted as (
  select s.id as seller_id, s.region_id, z.generated,
         count(*) over (partition by s.region_id) + 3 - row_number() over (partition by s.region_id order by s.id) as weight
  from sellers s
  join sizes z on z.region_id = s.region_id
),
cumulative as (
  select seller_id, region_id, generated, weight,
         sum(weight) over (partition by region_id order by seller_id)::bigint as upto,
         sum(weight) over (partition by region_id)::bigint as total
  from weighted
),
owned as (
  select seller_id, region_id, (upto * generated / total - (upto - weight) * generated / total)::integer as customers
  from cumulative
),
numbered as (
  select o.seller_id, o.region_id, row_number() over (order by o.seller_id, n) - 1 as k
  from owned o
  cross join generate_series(1, o.customers) as n
),
lists as (
  select names,
         jsonb_array_length(names -> 'companyPrefixes') as prefixes,
         jsonb_array_length(names -> 'companySuffixes') as suffixes,
         jsonb_array_length(names -> 'firstNames') as first_names,
         jsonb_array_length(names -> 'lastNames') as last_names
  from seed_input
)
insert into customers (company, contact, city, state, owner_id)
select
  -- k gives the pair (k mod prefixes, (k div prefixes + k mod prefixes) mod suffixes): a different
  -- pair for every k below prefixes × suffixes.
  (l.names -> 'companyPrefixes' ->> (n.k % l.prefixes)::integer) || ' ' ||
    (l.names -> 'companySuffixes' ->> ((n.k / l.prefixes + n.k % l.prefixes) % l.suffixes)::integer),
  (l.names -> 'firstNames' ->> (pg_temp.mix(n.k, 1) % l.first_names)::integer) || ' ' ||
    (l.names -> 'lastNames' ->> (pg_temp.mix(n.k, 2) % l.last_names)::integer),
  city.place ->> 0,
  city.place ->> 1,
  n.seller_id
from numbered n
cross join lists l
join regions r on r.id = n.region_id
cross join lateral (
  select (l.names -> 'cities' -> r.name) -> (pg_temp.mix(n.k, 3) % jsonb_array_length(l.names -> 'cities' -> r.name))::integer as place
) city
order by n.k;

-- Every item in every product line, around the item's list price, the cents ending in 9.
insert into products (name, price_cents)
select (i.names -> 'productLines' ->> (p / items.count)::integer) || ' ' || (i.names -> 'products' -> (p % items.count)::integer ->> 'name'),
       ((i.names -> 'products' -> (p % items.count)::integer ->> 'priceCents')::integer * (85 + (p * 37) % 31) / 1000) * 10 + 9
from seed_input i
cross join lateral (select jsonb_array_length(i.names -> 'products') as count, jsonb_array_length(i.names -> 'productLines') as lines) items
cross join lateral generate_series(0, items.count * items.lines - 1) as p
order by p;

-- How many sales each day gets: a weekday more than a Saturday, a Saturday more than a Sunday,
-- none on Thanksgiving, a little more each month, a tenth more in December (offices stock up for
-- the new year), and today only the hours from 7 to 10 AM.
create temporary table seed_sales on commit drop as
with days as (
  select d::date as d, i.today, i.sales as wanted
  from seed_input i
  cross join lateral generate_series(i.today - 729, i.today, interval '1 day') as d
),
weighted as (
  select d, d = today as is_today, wanted,
         case
           -- Thanksgiving, the fourth Thursday of November: the company is closed.
           when extract(month from d) = 11 and extract(isodow from d) = 4 and extract(day from d) between 22 and 28 then 0
           else case extract(isodow from d) when 6 then 50 when 7 then 36 else 100 end
             * (90 + pg_temp.mix(d - date '2000-01-01', 10) % 21)
             * (3650 + 730 - (today - d))
             * case when extract(month from d) = 12 then 110 else 100 end
             * case when d = today then 3 else 11 end
         end as weight
  from days
),
cumulative as (
  select d, is_today, wanted, weight,
         sum(weight) over (order by d)::bigint as upto,
         sum(weight) over ()::bigint as total
  from weighted
),
per_day as (
  select d, is_today, (upto * wanted / total - (upto - weight) * wanted / total)::integer as sales
  from cumulative
)
select row_number() over (order by p.d, n) as id, p.d, p.is_today, n as position, p.sales as of_day
from per_day p
cross join generate_series(1, p.sales) as n;

-- When, who and what. The sales of a day follow each other through the opening hours (7 AM to
-- 6 PM; today, 7 to 10 AM), each inside its own slot, so a later order number is a later sale.
create temporary table seed_orders on commit drop as
select s.id,
       (s.d + time '07:00' + make_interval(secs => slot.start + pg_temp.mix(s.id, 11) % greatest(slot.width, 1)))
         at time zone 'America/Los_Angeles' as sold_at,
       case
         -- One sale in sixty goes to a customer of the screens, the regulars.
         when pg_temp.mix(s.id, 12) % 60 = 0 then 1 + pg_temp.mix(s.id, 13) % mock.count
         else 1 + pg_temp.mix(s.id, 14) % everyone.count
       end as customer_id,
       case when pg_temp.mix(s.id, 15) % 50 = 0 then 'refunded' else 'paid' end as status,
       1 + pg_temp.mix(s.id, 16) % 5 as lines
from seed_sales s
cross join lateral (
  select (s.position - 1) * span / s.of_day as start, span / s.of_day as width
  from (select case when s.is_today then 3 * 3600 else 11 * 3600 end as span) hours
) slot
cross join (select jsonb_array_length(names -> 'mockCustomers') as count from seed_input) mock
cross join (select count(*) as count from customers) everyone;

-- One to five lines a sale, each a different product.
create temporary table seed_items on commit drop as
select o.id as sale_id, j as line,
       1 + (pg_temp.mix(o.id, 17) + j * 61) % products.count as product_id,
       1 + pg_temp.mix(o.id * 8 + j, 18) % 4 as quantity
from seed_orders o
cross join (select count(*) as count from products) products
cross join lateral generate_series(1, o.lines) as j;

-- A customer buys from the seller who looks after it.
insert into sales (id, number, customer_id, seller_id, sold_at, status, total_cents)
select o.id, 'SO-' || (100412 + o.id), o.customer_id, c.owner_id, o.sold_at, o.status::sale_status, t.total
from seed_orders o
join customers c on c.id = o.customer_id
join (
  select i.sale_id, sum(i.quantity * p.price_cents) as total
  from seed_items i
  join products p on p.id = i.product_id
  group by i.sale_id
) t on t.sale_id = o.id
order by o.id;

select setval('sales_id_seq', (select max(id) from sales));

insert into sale_items (sale_id, product_id, quantity, unit_cents)
select i.sale_id, i.product_id, i.quantity, p.price_cents
from seed_items i
join products p on p.id = i.product_id
order by i.sale_id, i.line;

-- A goal for every month of the two years: $420,000.00 for the app's month, $2,500.00 less for
-- each month before it.
insert into goals (month, goal_cents)
select to_char(m, 'YYYY-MM'), 42000000 - 250000 * (row_number() over (order by m desc) - 1)
from seed_input i
cross join lateral generate_series(date_trunc('month', (i.today - 729)::timestamp), date_trunc('month', i.today::timestamp), interval '1 month') as m
order by m;
