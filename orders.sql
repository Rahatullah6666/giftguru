create or replace function public.place_order(
  p_items jsonb, p_name text, p_phone text, p_address text, p_city text)
returns jsonb language plpgsql
security definer set search_path = '' as $$
declare
  v_order uuid;
  v_number text := 'GG-' || upper(left(replace(gen_random_uuid()::text, '-', ''), 8));
  v_total numeric := 0;
  v_item record;
  v_product record;
begin
  if auth.uid() is null then raise exception 'Please log in first'; end if;
  if coalesce(trim(p_name), '') = '' or coalesce(trim(p_phone), '') = ''
     or coalesce(trim(p_address), '') = '' or coalesce(trim(p_city), '') = '' then
    raise exception 'Fill in all delivery details';
  end if;
  if coalesce(jsonb_array_length(p_items), 0) not between 1 and 30 then
    raise exception 'Cart is empty or too large';
  end if;

  insert into public.orders (order_number, user_id, customer_name, phone,
    address, city, subtotal, total)
  values (v_number, auth.uid(), trim(p_name), trim(p_phone),
    trim(p_address), trim(p_city), 0, 0)
  returning id into v_order;

  for v_item in
    select (x->>'id')::uuid as id, sum((x->>'qty')::int)::int as qty
    from jsonb_array_elements(p_items) x group by 1
  loop
    if v_item.qty is null or v_item.qty not between 1 and 20 then
      raise exception 'Quantity must be 1 to 20';
    end if;
    update public.products set stock = stock - v_item.qty
    where id = v_item.id and is_active and stock >= v_item.qty
    returning name, price into v_product;
    if not found then raise exception 'A product is out of stock'; end if;

    insert into public.order_items (order_id, product_id, product_name,
      unit_price, quantity, line_total)
    values (v_order, v_item.id, v_product.name, v_product.price,
      v_item.qty, v_product.price * v_item.qty);
    v_total := v_total + v_product.price * v_item.qty;
  end loop;

  update public.orders set subtotal = v_total, total = v_total where id = v_order;
  return jsonb_build_object('order_number', v_number, 'total', v_total);
end;
$$;

revoke execute on function public.place_order(jsonb, text, text, text, text) from public, anon;
grant execute on function public.place_order(jsonb, text, text, text, text) to authenticated;
grant select on public.orders, public.order_items to authenticated;
