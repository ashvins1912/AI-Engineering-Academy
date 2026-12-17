# Paise kab lautenge?

Shop A ke customer ne refund ke baare mein poocha. Aapke paas return policy bhi hai aur doosri shop ki refund policy bhi. **Sahi topic milna sirf pehla step hai.** Answer kis shop ka hai aur kis condition mein valid hai, dono check karo.

Run these commands from the repository root with Python 3.10 or later. No package, key or network is needed.

```sh
python3 examples/hinglish/refund_demo.py
python3 -m unittest discover -s examples/hinglish
```

Before running, predict which passage should win. [Open the code](refund_demo.py) and follow the names in order.

| ID | Owner | Evidence |
|---|---|---|
| B1 | Shop B | Refund takes 2 days. |
| A1 | Shop A | Return the product within 7 days. |
| A2 | Shop A | Refund takes 5 working days after approval. |

## 1. From text to numbers

**Token** means a unit of text. Our tiny tokenizer lowercases the question, removes the final question mark and splits at spaces. Real tokenizers can split inside a word. The three IDs here belong to our invented vocabulary.

| Word | ID | Vector from TABLE |
|---|---:|---|
| paise | 1 | [1, 0] |
| kab | 2 | [0, 0] |
| lautenge | 3 | [1, 0] |

ID ko locker number samjho. Locker 3 ke andar [1, 0] rakha hai. ID 3 ka matlab ID 1 se teen guna importance nahi hai.

**Embedding matrix** means a table of vectors. Here six rows including the unknown word and two columns give shape 6 × 2. Looking up three IDs gives a 3 × 2 matrix. Adding its rows gives one query vector [2, 0]. This reduction is called sum pooling. It loses word order. We assigned the axes by hand for teaching. Real models learn representations and individual coordinates rarely have neat names.

## 2. From numbers to a source

**Cosine similarity** compares direction. Divide the dot product by the product of vector lengths. Our search indexes one topic tag per passage. A real document search usually embeds the passage itself.

1. Session se shop A mili. B1 ko pehle hi hata do. User ke question se shop permission decide mat karo.
2. A1 ka tag return hai. [2, 0] · [0, 1] = 0. Cosine bhi 0.
3. A2 ka tag refund hai. [2, 0] · [1, 0] = 2. Lengths 2 aur 1 hain, isliye cosine 1.
4. A2 wins. Keep its ID for the citation. A score of 1 expresses direction here. It gives no guarantee of truth.

**Break it.** Remove A2 by passing PAGES[:2]. B1 still matches the topic perfectly. Why should the answer be empty? Shop B is outside the user's scope. A1 describes the time to return the product. The program should print `No matching passage`.

## 3. From evidence to an answer

**Context** is the information the model receives for this request. An application could send the question, A2 and an instruction to cite the source. The demo returns the passage directly. It uses no language model.

**Grounding** means checking each claim against evidence. A useful answer is “Approval ke baad refund mein 5 working days lagte hain [A2].” If the user asks for an exact date, ask for the approval date and applicable working-day calendar. A2 alone cannot give a date.

**Context budget exercise.** Suppose instructions take 40 tokens, the question 10 and each passage 60. With a shared limit of 200 and 50 reserved for output, how many whole passages fit? One. After the reservations, 100 tokens remain. Count message overhead separately in a real system.

## 4. What happens inside attention?

This separate calculation shows a single attention head with one-dimensional keys. Retrieval chose a document outside the model. Attention mixes information inside a model layer. The demo uses toy values so you can calculate the result by hand.

| Step | Calculation | Meaning |
|---|---|---|
| Query and keys | Q = [1], K = [[1], [0]] | Current position kya dhoondh rahi hai aur dono positions kitna match karti hain? |
| Scaled scores | QKᵀ / √1 = [1, 0] | Larger scores get more weight. |
| Softmax | [1, exp(−1)] / (1 + exp(−1)) ≈ [0.731, 0.269] | Subtracting the largest score avoids overflow. |
| Values | 0.731… × 8 + 0.269… × 4 ≈ 6.924 | Dono positions ka content weighted sum mein aaya. |

Change both keys to [1]. Equal scores give equal weights and the output becomes 6. Change only the first value to 10. With the same equal keys, the output becomes 7. The weights remain unchanged.

In a transformer, learned matrices project hidden states X into Q = XWq, K = XWk and V = XWv. The projection matrices are parameters. The attention weights depend on the current inputs. A single head's output is an intermediate value. Later layers and a vocabulary projection produce scores for the next token.

## 5. Choose the next fix

| Symptom | First experiment | Evidence to save |
|---|---|---|
| “Refund nahi chahiye” still matches refund | Test negation. Our pooling drops unknown words, including nahi. Add intent checks or a contextual model. | Pairs with opposite intent |
| Correct page missing | Compare keyword and vector retrieval on the same questions. | Fraction with the correct passage in the top three |
| Correct page retrieved, answer says 7 days | Check which passage supports each generated claim. | Answer, source ID and quoted supporting line |
| Policy changed today | Update the source, refresh its index and invalidate stale cache entries. | Source version and retrieval timestamp |
| Coding agent says it fixed the bug | Add a failing case first, ask for a small change and rerun the entire test set. | Before and after output plus the diff |

**Independent exercise.** Add the synonym “paisa” so the question “Paisa kab?” finds A2. First write a test, then give the new token a valid table row. Recheck unknown words and cross-shop isolation. Explain why this change still cannot handle the negation case.
