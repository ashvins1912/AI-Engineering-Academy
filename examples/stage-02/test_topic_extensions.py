import unittest
from topic_extensions import (
    ModelContract, assert_disjoint_groups, categorical_naive_bayes,
    count_prior_window_events, error_slices, fit_numeric_preprocessor,
    gaussian_mixture_em, gaussian_mixture_responsibilities, grid_search,
    grouped_partition, permutation_importance_scores, polynomial_features,
    random_search, ridge_slope, robust_mad_scores,
    transform_numeric_preprocessor, validate_prediction_request,
)

class TopicExtensionTests(unittest.TestCase):
    def test_train_only_preprocessor_and_unseen_category(self):
        fitted = fit_numeric_preprocessor([1, 2, 3], ["red", "blue", "red"])
        rows = transform_numeric_preprocessor([None, 9], ["green", "red"], fitted)
        self.assertEqual(fitted["median"], 2)
        self.assertEqual(rows[0]["one_hot"], {"blue": 0, "red": 0})
        self.assertAlmostEqual(rows[0]["numeric"], (2 - fitted["mean"]) / fitted["scale"])

    def test_preprocessor_rejects_misaligned_data(self):
        with self.assertRaises(ValueError):
            fit_numeric_preprocessor([1, 2], ["red"])

    def test_point_in_time_feature_excludes_cutoff_and_future(self):
        self.assertEqual(count_prior_window_events([23, 24, 29, 30, 31], 30, 7), 3)
        with self.assertRaises(ValueError):
            count_prior_window_events([1], 5, 0)

    def test_ridge_and_polynomial_features(self):
        self.assertEqual(ridge_slope(5, 10, 5), 1)
        self.assertEqual(polynomial_features([2], 3), [[2.0, 4.0, 8.0]])

    def test_naive_bayes_posterior(self):
        posterior = categorical_naive_bayes({"spam": .4, "ham": .6}, {"spam": [.7, .8], "ham": [.1, .2]})
        self.assertAlmostEqual(posterior["spam"], .224 / .236)
        self.assertAlmostEqual(sum(posterior.values()), 1)

    def test_naive_bayes_rejects_zero_evidence(self):
        with self.assertRaisesRegex(ValueError, "zero"):
            categorical_naive_bayes({"a": 1.0}, {"a": [0.0]})

    def test_gmm_responsibilities_by_symmetry(self):
        result = gaussian_mixture_responsibilities(2, [1, 3], [1, 1], [.5, .5])
        self.assertAlmostEqual(result[0], .5)
        self.assertAlmostEqual(result[1], .5)

    def test_gmm_em_keeps_normalized_weights(self):
        result = gaussian_mixture_em([0, .1, 4, 4.1], [0, 4], [1, 1], [.5, .5], 3)
        self.assertAlmostEqual(sum(result["priors"]), 1)
        self.assertEqual(len(result["history"]), 3)

    def test_mad_scores_rank_extreme_value(self):
        scores = robust_mad_scores([10, 11, 10, 12, 11, 25])
        self.assertEqual(max(range(len(scores)), key=scores.__getitem__), 5)

    def test_group_partition_keeps_entities_disjoint(self):
        groups = ["a", "a", "b", "c", "c", "d"]
        train, valid = grouped_partition(groups, .25)
        self.assertTrue(assert_disjoint_groups(groups, train, valid))
        self.assertFalse(set(train) & set(valid))

    def test_group_assertion_detects_leakage(self):
        with self.assertRaisesRegex(ValueError, "leakage"):
            assert_disjoint_groups(["a", "a"], [0], [1])

    def test_grid_and_seeded_random_search(self):
        candidates = {"depth": [2, 3, 4], "rate": [.1, .2]}
        self.assertEqual(len(grid_search(candidates)), 6)
        self.assertEqual(random_search(candidates, 4, 7), random_search(candidates, 4, 7))
        self.assertEqual(len(random_search(candidates, 4, 7)), 4)

    def test_model_contract_rejects_out_of_range(self):
        contract = ModelContract(("age", "income"), {"age": (0, 120), "income": (0, None)})
        self.assertEqual(validate_prediction_request({"age": 30, "income": 10}, contract), {"age": 30.0, "income": 10.0})
        with self.assertRaisesRegex(ValueError, "bounds"):
            validate_prediction_request({"age": -5, "income": 10}, contract)

    def test_model_contract_rejects_missing_and_non_finite(self):
        contract = ModelContract(("age",), {"age": (0, 120)})
        with self.assertRaisesRegex(ValueError, "missing"):
            validate_prediction_request({}, contract)
        with self.assertRaisesRegex(ValueError, "finite"):
            validate_prediction_request({"age": float("nan")}, contract)

    def test_error_slices_report_support_and_recall(self):
        result = error_slices([1, 1, 0, 1], [1, 0, 0, 1], ["A", "A", "B", "B"])
        self.assertEqual(result["A"]["support"], 2)
        self.assertEqual(result["A"]["recall"], .5)
        self.assertEqual(result["B"]["recall"], 1)

if __name__ == "__main__":
    unittest.main()
