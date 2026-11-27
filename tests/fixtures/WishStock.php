<?php
// Fixture stock provider for real Twig and browser renders.
class FixtureWishStock
{
    public $groups = [];
    public $blocked = [];

    public function forPicker(array $ids): array
    {
        $this->groups[] = $ids;
        return array_fill_keys($this->blocked, false) + array_fill_keys($ids, true);
    }
}

function fixtureWishStock($class)
{
    if ($class !== \GuardiansBasicB2B\Services\WishListAvailability::class) {
        throw new RuntimeException('Unexpected fixture service: ' . $class);
    }
    return $GLOBALS['fixtureWishStock'] ??= new FixtureWishStock();
}

// Simulate the stock projection in legacy card fixtures which supply prebuilt maps.
function fixtureAvailableCardMap(array $map): array
{
    $sizes = ['any'=>true,'values'=>[]];
    foreach ($map['attributes'] as $key => &$field) {
        $attributeId = $field['attributeId'] ?? ($key + 1);
        $field['attributeId'] = $attributeId;
        foreach ($field['values'] as $index => &$value) {
            $id = $value['attributeValueId'] ?? ($index + 1);
            $value['attributeValueId'] = $id;
            $sizes['values'][$attributeId][$id] = true;
        }
        unset($value);
    }
    unset($field);
    $map['availableSizes'] = $sizes;
    return $map;
}
