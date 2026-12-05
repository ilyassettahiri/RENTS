<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Builder;

/**
 * Keyword search for listings, shared by the home / city / category, activities, tours and
 * services searches.
 *
 * It used to look for the whole phrase as typed in the title or description, so "voiture
 * automatique" found nothing: sellers mostly write their titles in English ("Car Hire...
 * Automatic") and the two words were rarely side by side. Now:
 *  - the search is split into words, filler words are dropped ("de", "location", "louer"...);
 *  - a listing must contain every remaining word (title, description, category, city or meta
 *    description), in any order;
 *  - a word also matches its English / French equivalent (voiture <-> car) and its singular.
 * The database collation ignores accents, so "velo" also matches "vélo".
 *
 * Listings whose title or category matches every word come first ("voiture" lists the cars before
 * scooters whose description says "no need for a car").
 */
class KeywordSearch
{
    private const COLUMNS = ['title', 'description', 'category', 'city', 'meta_description'];

    private const MAX_WORDS = 6;

    // Matched as whole words (plural allowed): "car" was found in "carrying", "care", "scar",
    // "auto" in "automatic", so a car search also listed many scooters.
    private const WHOLE_WORDS = ['car', 'auto'];

    // Columns that say what the listing is, for the ranking
    private const MAIN_COLUMNS = ['title', 'category'];

    private const STOP_WORDS = [
        // French
        'de', 'du', 'des', 'd', 'la', 'le', 'les', 'l', 'a', 'à', 'au', 'aux', 'en', 'et', 'ou',
        'pour', 'avec', 'sans', 'un', 'une', 'sur', 'par', 'mon', 'ma', 'mes', 'je', 'cherche',
        'location', 'locations', 'louer', 'loue', 'pas', 'cher', 'chere', 'chère', 'bon', 'marche', 'marché',
        // English
        'the', 'an', 'of', 'in', 'on', 'to', 'for', 'with', 'and', 'or', 'my', 'near',
        'rent', 'rental', 'rentals', 'renting', 'hire', 'cheap', 'best',
    ];

    // word => other words that mean the same thing (French <-> English)
    private const SYNONYMS = [
        'voiture' => ['car'], 'auto' => ['car'], 'car' => ['voiture'],
        'automatique' => ['automatic'], 'automatic' => ['automatique'],
        'manuelle' => ['manual'], 'manuel' => ['manual'], 'manual' => ['manuelle'],
        'moto' => ['motorcycle', 'motorbike'], 'motorcycle' => ['moto'], 'motorbike' => ['moto', 'motorcycle'],
        'scooter' => ['moped'], 'moped' => ['scooter'], 'mobylette' => ['moped', 'scooter'],
        'velo' => ['bike', 'bicycle'], 'vélo' => ['bike', 'bicycle'], 'bike' => ['velo', 'bicycle'], 'bicycle' => ['velo', 'bike'],
        'planche' => ['board', 'surfboard'], 'surfboard' => ['planche'], 'board' => ['planche'],
        'combinaison' => ['wetsuit'], 'wetsuit' => ['combinaison'],
        'livraison' => ['delivery'], 'delivery' => ['livraison'],
        'aeroport' => ['airport'], 'aéroport' => ['airport'], 'airport' => ['aeroport'],
        'navette' => ['shuttle', 'transfer', 'taxi'], 'transfert' => ['transfer'], 'transfer' => ['transfert', 'navette'],
        'casque' => ['helmet'], 'helmet' => ['casque'],
        'galerie' => ['rack'], 'porte' => ['rack'], 'rack' => ['galerie', 'porte'],
        'mois' => ['month', 'monthly'], 'mensuel' => ['monthly', 'month'], 'month' => ['mois'], 'monthly' => ['mois', 'mensuel'],
        'semaine' => ['week', 'weekly'], 'week' => ['semaine'], 'weekly' => ['semaine'],
        'jour' => ['day', 'daily'], 'journee' => ['day'], 'journée' => ['day'], 'day' => ['jour'], 'daily' => ['jour'],
        'bagage' => ['luggage', 'baggage'], 'luggage' => ['bagage'], 'consigne' => ['storage', 'locker'], 'storage' => ['consigne'],
        'excursion' => ['tour', 'trip'], 'visite' => ['tour'], 'tour' => ['excursion', 'visite'], 'trip' => ['excursion'],
        'cours' => ['lesson', 'class'], 'lesson' => ['cours'],
        'bateau' => ['boat'], 'boat' => ['bateau'], 'chameau' => ['camel'], 'camel' => ['chameau'],
        'appartement' => ['apartment', 'flat'], 'apartment' => ['appartement'],
        'maison' => ['house'], 'chambre' => ['room'], 'room' => ['chambre'],
        'essence' => ['petrol', 'gasoline'], 'diesel' => ['gasoil'], 'gasoil' => ['diesel'],
        'climatisation' => ['air conditioning'], 'clim' => ['air conditioning', 'climatisation'],
        'plage' => ['beach'], 'beach' => ['plage'], 'desert' => ['désert'], 'désert' => ['desert'],
    ];

    /**
     * The search split into groups: a listing must match at least one form of every group.
     *
     * @return array<int, array<int, string>>
     */
    public static function groups(?string $keyword): array
    {
        $keyword = mb_strtolower(trim((string) $keyword));
        if ($keyword === '') {
            return [];
        }

        // Letters, digits and the "'" of l'/d' are kept; everything else separates words
        $words = preg_split("/[^\\p{L}\\p{N}]+/u", str_replace(["’", "'"], ' ', $keyword), -1, PREG_SPLIT_NO_EMPTY);

        $groups = [];
        foreach ($words as $word) {
            if (in_array($word, self::STOP_WORDS, true) || mb_strlen($word) < 2) {
                continue;
            }
            $forms = [$word];
            // Plural -> singular ("voitures", "cars", "planches")
            if (mb_strlen($word) > 3 && in_array(mb_substr($word, -1), ['s', 'x'], true)) {
                $forms[] = mb_substr($word, 0, -1);
            }
            foreach ($forms as $form) {
                foreach (self::SYNONYMS[$form] ?? [] as $synonym) {
                    $forms[] = $synonym;
                }
            }
            $groups[] = array_values(array_unique($forms));
            if (count($groups) >= self::MAX_WORDS) {
                break;
            }
        }

        // Only filler words ("location de"): search the phrase as typed
        if (! $groups) {
            $groups[] = [$keyword];
        }

        return $groups;
    }

    /**
     * Adds the keyword conditions to a listings query (nothing for an empty keyword), and orders
     * the listings whose title or category matches every word first. Call it before the query's
     * own ordering (saves, newest), which then applies within each of the two sets.
     */
    public static function apply(Builder $query, ?string $keyword): Builder
    {
        $groups = self::groups($keyword);
        if (! $groups) {
            return $query;
        }

        foreach ($groups as $forms) {
            $query->where(function ($q) use ($forms) {
                foreach ($forms as $form) {
                    [$operator, $value] = self::condition($form);
                    foreach (self::COLUMNS as $column) {
                        $q->orWhere('listings.' . $column, $operator, $value);
                    }
                }
            });
        }

        // CASE WHEN (title/category match group 1) AND (... group 2) THEN 0 ELSE 1 END
        $all = [];
        $bindings = [];
        foreach ($groups as $forms) {
            $any = [];
            foreach ($forms as $form) {
                [$operator, $value] = self::condition($form);
                foreach (self::MAIN_COLUMNS as $column) {
                    $any[] = 'listings.' . $column . ' ' . strtoupper($operator) . ' ?';
                    $bindings[] = $value;
                }
            }
            $all[] = '(' . implode(' OR ', $any) . ')';
        }
        $query->orderByRaw('CASE WHEN ' . implode(' AND ', $all) . ' THEN 0 ELSE 1 END', $bindings);

        return $query;
    }

    /** @return array{0: string, 1: string} operator and value for one form of a word */
    private static function condition(string $form): array
    {
        if (in_array($form, self::WHOLE_WORDS, true)) {
            // Letters only (see WHOLE_WORDS), nothing to escape
            return ['regexp', '\\b' . $form . 's?\\b'];
        }

        return ['like', '%' . addcslashes($form, '%_\\') . '%'];
    }
}
