---
layout: note-part
title: Lambda C
description: "The pure Calculus of Constructions: four dependencies in one typed calculus."
parent: lambda-cube
part: 6
permalink: /notes/lambda-cube/lambda-c/
field: "logic & foundations"
tags:
  - lambda calculus
  - type theory
  - logic
---

<nav class="note-local-toc" aria-label="On this page">
  <p>On this page</p>
  <ol>
    <li><a href="#summit">1. What is combined at the summit?</a></li>
    <li><a href="#specification">2. The pure two-sort specification</a></li>
    <li><a href="#contexts">3. Legal contexts and judgments</a></li>
    <li><a href="#products">4. The four product formations</a></li>
    <li><a href="#combined-example">5. A family-indexed polymorphic derivation</a></li>
    <li><a href="#computation">6. Computation at all three levels</a></li>
    <li><a href="#operators">7. Operators, polymorphism, and impredicativity</a></li>
    <li><a href="#logic">8. Constructive reading and its limits</a></li>
    <li><a href="#metatheory">9. Metatheorems and checking</a></li>
    <li><a href="#scope">10. Numerical expressiveness and system boundaries</a></li>
    <li><a href="#questions">11. Questions</a></li>
  </ol>
</nav>

## 1. What is combined at the summit? {#summit}

The preceding pages develop three different extensions of [simple types]({{ '/notes/lambda-cube/simply-typed-lambda-calculus/' | relative_url }}). [System F]({{ '/notes/lambda-cube/lambda-two/' | relative_url }}) lets **terms depend on types**. [Weak omega]({{ '/notes/lambda-cube/lambda-weak-omega/' | relative_url }}) lets **types depend on types** through type operators. [Lambda P]({{ '/notes/lambda-cube/lambda-p/' | relative_url }}) lets **types depend on terms**. Each retains the original dependence of terms on terms. The pure Calculus of Constructions, abbreviated **$\lambda C$** or **CC**, permits all four directions at once.

This combination has a precise meaning: it permits **four product formation rules**, not four unrelated new kinds of application. A single Church-style grammar of pseudo-terms, one dependent product $\Pi$, one lambda binder $\lambda$, and beta substitution serve all levels. A sort judgment decides whether an expression is a type, a family kind, or a program. Writing a familiar symbol from a richer proof assistant does not confer an extra rule on this pure calculus.

{% capture dependency_definition %}
The cube's product rule pairs classify the **sort of the domain** and the **sort of the codomain** of a product:

| Pair                | What the product enables                      | Earlier vertex                   |
| ------------------- | --------------------------------------------- | -------------------------------- |
| $(\star,\star)$     | Objects depending on objects                  | $\lambda\to$                     |
| $(\square,\star)$   | Objects depending on types; term polymorphism | $\lambda2$                       |
| $(\star,\square)$   | Types depending on objects; indexed families  | $\lambda P$                      |
| $(\square,\square)$ | Constructors depending on types               | weak $\lambda\underline{\omega}$ |

All rows describe legal **judgments**, not automatic existence of inhabitants. The full $\lambda\omega$/Fω vertex has the first, second, and fourth rows but lacks $(\star,\square)$; $\lambda C$ adds that remaining dependence.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="1.1" title="Four distinct dependency directions" content=dependency_definition %}

For example, a family can first accept a **type** $X$ and then an **object** $x:X$, returning the type $P\,X\,x$. A program can abstract over both arguments and subsequently accept a proof at that type. Neither $\lambda2$, weak omega, nor $\lambda P$ **alone** can formulate the entire closed program. Section 5 derives it rather than treating the family as a magical constant.

## 2. The pure two-sort specification {#specification}

We choose the **pure** vertex of the lambda cube, not a practical implementation with added inductive definitions, universes, or axioms. The grammar is intentionally small; the typing rules will do the sorting. As in the previous $\lambda P$ note, a raw expression has no automatic right to be used as a type merely because it looks like one.

{% capture syntax_definition %}
Let variables range over a countably infinite supply. The two primitive sorts are $\star$ and $\square$, and raw pseudo-terms are

$$
M,N,A,B::=x\mid\star\mid\square\mid(M\,N)
  \mid(\lambda x:A.M)\mid(\Pi x:A.B).
$$

The **only** sort axiom is

$$
\varnothing\vdash\star:\square.
$$

There is **no** judgment $\square:\square$ or $\square:\star$. The permitted product pairs, and no others, are

$$
\mathcal R_C=\{(\star,\star),(\square,\star),
                 (\star,\square),(\square,\square)\}.
$$

There are no primitive constants beyond the two sorts, no built-in term constructors for data, and no reduction relation besides beta.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="2.1" title="Axiom, grammar, and complete pair set" content=syntax_definition %}

The unified raw grammar lets a **type** itself contain a beta redex or a dependent product. It also lets a badly sorted expression be _written_: $(\star\,\star)$ is a raw pseudo-term, but the rules do not make $\star$ a function applicable to $\star$. A legal **type** satisfies $\Gamma\vdash A:\star$. A legal **kind** or family classification satisfies $\Gamma\vdash K:\square$. An **object** has a judgment $\Gamma\vdash M:A$ with $\Gamma\vdash A:\star$. These classifications emerge from derivations and may overlap in the standard hierarchy; they are not tags that exempt an expression from checking.

{% capture scope_definition %}
$\Pi x:A.B$ binds $x$ in its codomain $B$, not in its domain $A$. Both $\lambda x:A.M$ and $\Pi x:A.B$ are subject to alpha-renaming and capture-avoiding substitution. Application associates left; an ordinary arrow $A\to B$ abbreviates $\Pi x:A.B$ **only when** $x\notin FV(B)$ and the formation rule applies. A displayed square bracket for type instantiation in the System F note becomes ordinary application in the present **unified** grammar.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="2.2" title="Binding and arrow notation" content=scope_definition %}

An axiom $\star:\square$ does **not** make $\square$ self-typed. The missing $\square:\square$ is a genuine boundary, not a cosmetic convention. It also prevents the casual identification of pure CC with a one-universe “type-in-type” language. We will not appeal to a hierarchy of universes that has not been declared either.

## 3. Legal contexts and judgments {#contexts}

A dependent declaration may refer to _earlier_ variables, so contexts must be ordered. The sort of a declaration's annotation is checked in the context **before** the new name is introduced. This discipline applies equally to object variables, type variables, and family variables; the grammar has no separate untyped namespace that can bypass it.

{% capture context_definition %}
$\varnothing$ is a legal context. If $\Gamma$ is legal, $x$ is fresh for its declared variables, and $\Gamma\vdash A:s$ for $s\in\{\star,\square\}$, then $\Gamma,x:A$ is legal. A judgment $\Gamma\vdash M:A$ asserts the existence of a finite derivation using the rules below. A merely printed statement $M:A$ is not a judgment until its context and premises have been checked.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="3.1" title="Ordered context formation" content=context_definition %}

{% capture structural_rules %}
With $s\in\{\star,\square\}$, the sort axiom extends through legal contexts by weakening. Variable introduction and weakening are

$$
\frac{\Gamma\vdash A:s}{\Gamma,x:A\vdash x:A}
\;(\mathrm{var}),
\qquad
\frac{\Gamma\vdash M:B\quad\Gamma\vdash A:s}
     {\Gamma,x:A\vdash M:B}\;(\mathrm{weak}),
$$

where $x$ is fresh for $\Gamma$ in each rule. Bound variables can be alpha-renamed first so that these extensions are legal. In particular $\varnothing\vdash\star:\square$ allows the first declaration $X:\star$, but it does not assert an inhabitant of every type $X$.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="3.2" title="Variable and weakening rules" content=structural_rules %}

For instance, $X:\star,x:X$ is legal: the context $X:\star$ gives $X:\star$ before declaring $x$. In contrast, $x:X,X:\star$ is not a legal _ordering_: the annotation $X$ is not yet available at the first extension. Likewise, a family $P$ with a type involving $X$ must be declared after $X$, or its own binder must abstract over $X$ in the correct sort.

The **same colon** appears at several levels. $X:\star$ says $X$ is a type; $x:X$ says $x$ is an object; $P:K$ can say $P$ is a type family when $K:\square$. But $\square$ itself has no sort, so one cannot introduce a declaration whose annotation is $\square$ without a derivation of $\square:s$. Kinds constrain declarations; they are not ordinary runtime data.

## 4. The four product formations {#products}

There is just one **parameterized** formation rule. Let $s\_1,s\_2\in\{\star,\square\}$ and require the selected pair to belong to $\mathcal R\_C$. The second premise is checked **under the bound variable**, where the codomain may depend on it.

{% capture product_rule %}
The product rule, together with the introduction and elimination rules for its inhabitants, is

$$
\frac{\Gamma\vdash A:s_1\qquad\Gamma,x:A\vdash B:s_2}
     {\Gamma\vdash\Pi x:A.B:s_2}
\;(\Pi),\qquad(s_1,s_2)\in\mathcal R_C,
$$

$$
\frac{\Gamma,x:A\vdash M:B\qquad
      \Gamma\vdash\Pi x:A.B:s}
     {\Gamma\vdash\lambda x:A.M:\Pi x:A.B}
\;(\lambda),
$$

$$
\frac{\Gamma\vdash F:\Pi x:A.B\qquad\Gamma\vdash a:A}
     {\Gamma\vdash F\,a:B[x:=a]}
\;(\mathrm{app}).
$$

The formation premise in $(\lambda)$ is essential: an arbitrary annotated lambda cannot acquire a type whose product has no derivation. The result of application is the **capture-avoiding** substitution of the argument into the codomain.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="4.1" title="Products, abstraction, and application" content=product_rule %}

Each pair has a short characteristic derivation. They are **examples**, not additional axioms:

$$
\begin{array}{c|c|c}
\text{pair}&\text{context and expression}&\text{resulting sort}\\
(\star,\star)&A:\star\vdash\Pi x:A.A&\star\\
(\square,\star)&\varnothing\vdash\Pi X:\star.X\to X&\star\\
(\star,\square)&A:\star\vdash\Pi x:A.\star&\square\\
(\square,\square)&\varnothing\vdash\Pi X:\star.\star&\square
\end{array}
$$

The second line is a **polymorphic type**, while the fourth is a **kind for a type operator**. Both quantify over $X:\star$, but their codomain sorts differ. The third is a **kind for a family of types indexed by objects**, not an object-level type of values called $\star$. In every row, the domain has been checked at the indicated sort; the table does not mean that an inhabitant of every displayed product is automatic.

{% capture arrow_lemma %}
If $\Gamma\vdash A:s\_1$ and $\Gamma\vdash B:s\_2$, a fresh $x$ allows $\Gamma,x:A\vdash B:s\_2$ by weakening. When $(s\_1,s\_2)\in\mathcal R\_C$, the notation $A\to B:=\Pi x:A.B$ then has sort $s\_2$. In particular, a nondependent arrow into $\star$ has sort $\square$ when its **domain is an object type** of sort $\star$; it is not the arrow type of an ordinary term returning the sort as a runtime value.
{% endcapture %}
{% include note-statement.liquid kind="Lemma" number="4.2" title="Nondependent arrows still retain their sorts" content=arrow_lemma %}

## 5. A family-indexed polymorphic derivation {#combined-example}

The preceding three edges finally interact in one context. We first construct the **kind** of a family accepting any type $X$ and then any term $x:X$. Only after this kind is justified may we declare a free family variable $P$ of that kind.

{% capture family_kind_definition %}
Define the raw expression

$$
K:=\Pi X:\star.\Pi x:X.\star.
$$

Under $X:\star$, $X:\star$ and $X:\star,x:X\vdash\star:\square$ give

$$
X:\star\vdash\Pi x:X.\star:\square
\qquad\text{by }(\star,\square).
$$

Since $\varnothing\vdash\star:\square$, the outer product is legal by $(\square,\square)$:

$$
\varnothing\vdash K:\square.
$$

Thus $\Gamma\_P:=(P:K)$ is a **legal context**. $P$ is a declared family, not a closed constant whose existence is inferred from $K$.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="5.1" title="A type-and-object indexed family kind" content=family_kind_definition %}

Under $\Gamma\_P,X:\star,x:X$, two applications of the family variable have precise sorts:

$$
\Gamma_P,X:\star,x:X\vdash P\,X:\Pi x:X.\star,
\qquad
\Gamma_P,X:\star,x:X\vdash P\,X\,x:\star.
$$

For the first application, $P:K$ expects an argument of type $\star$, and $X:\star$ supplies it; substituting $X$ into $\Pi x:X.\star$ yields the displayed family kind. For the second, $x:X$ supplies an **object** argument and the result $\star$ confirms that $P\,X\,x$ is a **type**. One cannot skip either application or declare $p:P\,X\,x$ before this judgment.

{% capture combined_lemma %}
Take $p$ fresh. The valid context $\Gamma\_P,X:\star,x:X,p:P\,X\,x$ gives

$$
\Gamma_P,X:\star,x:X,p:P\,X\,x
\vdash p:P\,X\,x.
$$

By $(\star,\star)$ the inner nondependent arrow $P\,X\,x\to P\,X\,x$ is a **type**, so the first abstraction derives

$$
\Gamma_P,X:\star,x:X\vdash
\lambda p:P\,X\,x.p:
 P\,X\,x\to P\,X\,x.
$$

A further $(\star,\star)$ product and abstraction at $x:X$ derive

$$
\Gamma_P,X:\star\vdash
\lambda x:X.\lambda p:P\,X\,x.p
:\Pi x:X.\bigl(P\,X\,x\to P\,X\,x\bigr).
$$

The codomain of the outermost product is now a **type** of sort $\star$, while its domain $\star$ has sort $\square$; $(\square,\star)$ therefore gives

$$
\Gamma_P\vdash
\lambda X:\star.\lambda x:X.\lambda p:P\,X\,x.p
:\Pi X:\star.\Pi x:X.
  \bigl(P\,X\,x\to P\,X\,x\bigr).
$$

All binders are chosen fresh for the earlier context. This is a derivation **under the assumption $P:K$**, not an assertion that bare CC has a primitive predicate constant $P$.
{% endcapture %}
{% include note-statement.liquid kind="Lemma" number="5.2" title="The three-binder combined example" content=combined_lemma %}

We can even discharge the **family assumption**. Its kind $K$ has sort $\square$ and the just-derived result type has sort $\star$ under $P:K$. Another use of $(\square,\star)$ forms the product over $P$, so the fully closed term

$$
\lambda P:K.\lambda X:\star.\lambda x:X.
  \lambda p:P\,X\,x.p
$$

has the following type under the **empty** context:

$$
\Pi P:K.\Pi X:\star.\Pi x:X.
  (P\,X\,x\to P\,X\,x).
$$

This closure uses an additional derivation, not an imaginary closed value of $P$. It also shows why the result type must be formed with the right sort rather than inferred from the number of lambdas alone.

{% capture instantiated_corollary %}
In a legal extension with $P:K$, $A:\star$, $a:A$, and $q:P\,A\,a$, the three-binder function from Lemma 5.2 applies successively to $A$, $a$, and $q$. Its result has type $P\,A\,a$ and reduces by three beta steps to $q$. The intermediate types are

$$
\begin{aligned}
&\Pi x:A.(P\,A\,x\to P\,A\,x),\\
&P\,A\,a\to P\,A\,a,\\
&P\,A\,a.
\end{aligned}
$$

The displayed context **assumes** $a$ and $q$; it does not claim that every type $A$ has a closed inhabitant or that every indexed proposition is provable.
{% endcapture %}
{% include note-statement.liquid kind="Corollary" number="5.3" title="Instantiation determines each result type" content=instantiated_corollary %}

## 6. Computation at all three levels {#computation}

Because types and kinds can contain applications, computation is not confined to a runtime object. The **same** beta contraction acts on legal pseudo-terms, and full reduction may step inside an annotation, a dependent product, or the term used as a type's index. Calling these “term-level,” “type-level,” and “kind-level” steps describes the _role_ of a redex in a derivation; it does not introduce three incompatible conversion relations.

{% capture substitution_definition %}
Capture-avoiding substitution $M[x:=N]$ replaces free occurrences of $x$ throughout the unified syntax. It traverses lambda annotations and product domains, and it traverses codomains or bodies until a binder for $x$ blocks replacement. When a different binder $y$ occurs free in $N$, rename $y$ before descending so the inserted free variable stays free. For instance, for fresh $z$,

$$
(\Pi y:X.P\,X\,x)[x:=y]
=_\alpha\Pi z:X.P\,X\,y.
$$

This example is about raw syntax; if an external $y:X$ is in the checking context, the clashing bound $y$ must first be alpha-renamed there too. Product binders do **not** scope over their own domain annotation.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="6.1" title="One substitution across all layers" content=substitution_definition %}

{% capture beta_definition %}
The root beta contraction and its full compatible closure are

$$
(\lambda x:A.M)\,N\to_{\beta}M[x:=N].
$$

A one-step reduction contracts **one** redex anywhere in a pseudo-term, including under lambda and product binders and inside annotations. Write $\to\_{\beta}^{\*}$ for a finite sequence of zero or more steps, and $=\_{\beta}$ for the equivalence relation generated by steps in either direction. We assume **beta only**: no eta conversion, definitional delta unfolding, iota reduction for datatypes, or equality reflection.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="6.2" title="Full beta reduction and conversion" content=beta_definition %}

Three examples locate the redex without changing the rule. For a type $A$ and term $a:A$, the polymorphic identity computes at its **object** level:

$$
(\lambda X:\star.\lambda x:X.x)\,A\,a
\to_{\beta}(\lambda x:A.x)\,a
\to_{\beta}a.
$$

The constructor $E:=\lambda X:\star.X\to X$ has kind $\Pi X:\star.\star$ by $(\square,\square)$, so $E\,A\to\_{\beta}A\to A$ computes a **type**. In the legal family context $\Gamma\_P,A:\star,a:A$, reducing an index inside a type gives

$$
P\,A\,((\lambda z:A.z)\,a)
\to_{\beta}P\,A\,a.
$$

A well-formed **kind** can contain a redex, too. The closed type-level identity $\mathsf{IdT}:=\lambda X:\star.X$ has kind $\Pi X:\star.\star$, formed by $(\square,\square)$. Under $A:\star$, the application $\mathsf{IdT}\,A$ is a type of sort $\star$, so $(\star,\square)$ forms a kind with that type as its domain:

$$
A:\star\vdash\Pi x:(\mathsf{IdT}\,A).\star:\square,
\qquad
\Pi x:(\mathsf{IdT}\,A).\star
\to_{\beta}\Pi x:A.\star.
$$

The beta step occurs **inside** a kind expression; it never requires the untypable judgment $\square:\square$. In particular, one may not form $\lambda X:\star.\square$, since typing such an abstraction would require $\square$ itself to have a sort.

{% capture conversion_definition %}
The conversion rule changes the **assigned type**, not the object term:

$$
\frac{\Gamma\vdash M:B\qquad
      \Gamma\vdash B':s\qquad B=_{\beta}B'}
     {\Gamma\vdash M:B'}\;(\mathrm{conv}),
\quad s\in\{\star,\square\}.
$$

A well-sortedness premise is essential. For example, in the context $\Gamma\_P,A:\star,a:A,q:P\,A\,a$, the same $q$ may be assigned the convertible type $P\,A\,((\lambda z:A.z)\,a)$ after checking that this expression has sort $\star$.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="6.3" title="Definitional equality is beta equality" content=conversion_definition %}

Notice that conversion can compare types containing both **type arguments** and **term indices**. It still compares beta-convertible syntax, not arbitrary mathematical predicates that happen to have identical semantic extensions.

## 7. Operators, polymorphism, and impredicativity {#operators}

The combined rules also produce examples that do not mention the family $P$. They show how a term-level polymorphic function, a type-level operator, and a product over all types have different judgments even when the same variable name $X$ appears in each printed expression.

{% capture identity_definition %}
The **closed polymorphic identity** and its type are

$$
\mathsf{Id}:=\lambda X:\star.\lambda x:X.x,
\qquad
\mathsf{Id}:\Pi X:\star.(X\to X).
$$

Under $X:\star$, the inner arrow has sort $\star$ by $(\star,\star)$; the outer product has sort $\star$ by $(\square,\star)$. Therefore $\mathsf{Id}$ is an **object**. Given a well-formed type $A:\star$, $\mathsf{Id}\,A$ has type $A\to A$ and reduces to $\lambda x:A.x$.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="7.1" title="A term abstracting over a type" content=identity_definition %}

{% capture operator_definition %}
The **closed endofunction-type operator** is

$$
\mathsf{End}:=\lambda X:\star.(X\to X)
:\Pi X:\star.\star,
\qquad
\varnothing\vdash\Pi X:\star.\star:\square.
$$

Here the codomain expression $\star$ has sort $\square$, so the product uses $(\square,\square)$. $\mathsf{End}$ is a **constructor**, not an object of type $\Pi X:\star.X\to X$. For $A:\star$, its result $\mathsf{End}\,A$ has type $\star$ and beta-reduces to $A\to A$.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="7.2" title="A constructor abstracting over a type" content=operator_definition %}

A common error is to swap the two displayed codomains: $X\to X$ is a **type** of sort $\star$, whereas $\star$ is a **sort** of sort $\square$. The former product $\Pi X:\star.X\to X$ is an object-level polymorphic **type**; the latter $\Pi X:\star.\star$ is a **kind** classifying type operators. Both are legal because the corresponding two rule pairs are separately present.

{% capture impredicative_definition %}
The type $\mathsf I:=\Pi X:\star.(X\to X)$ is closed and itself has sort $\star$. The product binder $X:\star$ ranges over **all** types of sort $\star$, including $\mathsf I$; hence applying $\mathsf{Id}$ to $\mathsf I$ is well typed:

$$
\mathsf{Id}\,\mathsf I:
\mathsf I\to\mathsf I.
$$

This is impredicative quantification in the pure sort $\star$. It does **not** postulate $\star:\star$; the product formation uses $(\square,\star)$, and the sole sort axiom remains $\star:\square$.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="7.3" title="Impredicativity without type-in-type" content=impredicative_definition %}

The example also distinguishes internal polymorphism from a metalinguistic family of separately typed terms: $\mathsf{Id}$ is **one closed term**, and it may be instantiated at $A$ and at $\mathsf I$ in the same expression. A type operator can itself be instantiated similarly, but the result is a **type**, not a runtime proof of it.

## 8. Constructive reading and its limits {#logic}

Under Curry–Howard, a type can be read as a proposition and an inhabitant as a proof. A dependent product over **objects** corresponds to universal quantification over their values; a product over **types** corresponds to polymorphic or second-order quantification. The interpretation illuminates the rules, but it does not make every well-formed type inhabited or confer a built-in proof of a classical principle.

{% capture logical_definition %}
In a legal context $A:\star,P:\Pi x:A.\star$, the expression $\Pi x:A.P\,x$ is a type of sort $\star$. An inhabitant $f$ supplies, for each $a:A$, a term $f\,a:P\,a$. In a different context, $\Pi X:\star.X\to X$ is a type of sort $\star$ with the closed inhabitant $\mathsf{Id}$. These two products quantify over **different domains**: the first over objects of $A$, the second over types $X$.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="8.1" title="Two quantifiers with different input sorts" content=logical_definition %}

{% capture consistency_corollary %}
The pure type $\mathsf{False}:=\Pi X:\star.X$ has no **closed** inhabitant. This standard consistency consequence is stated without proof. It does not imply that an arbitrary extension with new axioms or reduction rules remains consistent, nor that every logical connective is a built-in primitive.
{% endcapture %}
{% include note-statement.liquid kind="Corollary" number="8.2" title="A closed uninhabited polymorphic type" content=consistency_corollary %}

There is no automatic **dependent pair** $\Sigma x:A.B(x)$ with projections merely because $\Pi x:A.B(x)$ exists. An impredicative Church encoding might simulate a chosen interface, but that is a construction with its own typing and equations, not an extra primitive rule. Nor does the calculus include a primitive identity type with transport, a natural-number induction principle, proof irrelevance, quotient types, or an axiom of excluded middle. These can be discussed only after stating a particular encoding or extension. The next and final [Propositions as Types]({{ '/notes/lambda-cube/propositions-as-types/' | relative_url }}) note will treat the logical reading on its own terms; this page fixes the **core calculus** first.

## 9. Metatheorems and checking {#metatheory}

The following statements are **proof-free** results about this **pure** Church-style PTS with exactly the axiom and pairs of §2. Beta reduction is full on well-typed pseudo-terms, including subexpressions of types and kinds; it is not merely evaluation of a closed object program. A new constant or rewrite rule would require renewed checks.

{% capture substitution_lemma %}
If $\Gamma,x:A,\Delta\vdash M:B$ and $\Gamma\vdash N:A$, then capture-free substitution preserves the judgment after substituting in the **remaining context**, object, and its type:

$$
\Gamma,\Delta[x:=N]\vdash
M[x:=N]:B[x:=N].
$$

Every resulting declaration must remain well sorted. The statement covers an $x$ ranging over objects, types, or family constructors when its domain is legal; it does not let a free variable be replaced by an expression of the wrong sort.
{% endcapture %}
{% include note-statement.liquid kind="Lemma" number="9.1" title="Substitution in dependent contexts" content=substitution_lemma %}

{% capture confluence_theorem %}
Full beta reduction of raw pseudo-terms is confluent up to alpha-renaming: if $M\to\_{\beta}^{\*}N\_1$ and $M\to\_{\beta}^{\*}N\_2$, some $Q$ satisfies $N\_1\to\_{\beta}^{\*}Q$ and $N\_2\to\_{\beta}^{\*}Q$. In particular, beta-convertible normal forms are alpha-equivalent. Confluence alone does **not** assert that an arbitrary raw pseudo-term normalizes.
{% endcapture %}
{% include note-statement.liquid kind="Theorem" number="9.2" title="Church–Rosser confluence" content=confluence_theorem %}

{% capture preservation_theorem %}
If $\Gamma\vdash M:A$ and $M\to\_{\beta}^{\*}N$, then $\Gamma\vdash N:A$; this is **subject reduction** for the pure system, including reductions inside lambda annotations and products. Conversion may be needed inside the derivation to restore the original printed type. No reduction of an arbitrary ill-typed raw expression receives this guarantee.
{% endcapture %}
{% include note-statement.liquid kind="Theorem" number="9.3" title="Subject reduction" content=preservation_theorem %}

{% capture normalization_theorem %}
If $\Gamma\vdash M:A$, both $M$ and $A$ are **strongly normalizing** for full beta: no infinite beta sequence begins at either. Combined with confluence, each has a unique beta-normal form modulo alpha. This theorem concerns legal expressions of **pure** CC, not arbitrary raw terms, unrestricted general recursion, or a later calculus with additional computation rules.
{% endcapture %}
{% include note-statement.liquid kind="Theorem" number="9.4" title="Strong normalization of legal expressions" content=normalization_theorem %}

{% capture uniqueness_theorem %}
If the same annotated pseudo-term has $\Gamma\vdash M:A$ and $\Gamma\vdash M:B$, then $A=\_{\beta}B$. Literal equality of the printed types is false when a type family computes: for example, $P\,A\,((\lambda z:A.z)\,a)$ and $P\,A\,a$ may both be assigned to an object via conversion.
{% endcapture %}
{% include note-statement.liquid kind="Theorem" number="9.5" title="Type uniqueness modulo beta" content=uniqueness_theorem %}

{% capture decidability_theorem %}
With a **legal supplied context** and **explicit Church-style binder annotations**, deciding $\Gamma\vdash M:A$ for a given well-sorted $A$ is possible. Syntax-directed synthesis for these annotated inputs can compute a type up to beta conversion or report failure. At an application, a checker normalizes the inferred function type to expose a $\Pi$, checks the argument, and substitutes it into the codomain. Since legal types and terms strongly normalize and beta-normal forms are unique, beta conversion of **well-typed** expressions is decidable by normalization and alpha comparison. The theorem does not decide arbitrary **inhabitation** or unannotated Curry-style reconstruction.
{% endcapture %}
{% include note-statement.liquid kind="Theorem" number="9.6" title="Decidable explicit checking, not arbitrary search" content=decidability_theorem %}

There is a sharp distinction between **checking an existing derivation candidate** and finding a term for a desired type. Repeatedly enumerating candidates and checking them can eventually confirm a positive instance, but does not itself settle negative instances. Likewise, normalization may be expensive despite being guaranteed to terminate; a finite procedure is not a promise of an efficient proof assistant.

## 10. Numerical expressiveness and system boundaries {#scope}

The closed polymorphic Church numeral type from System F is well formed in this calculus, so its established lower-bound constructions embed. This observation does not supply a primitive natural-number datatype, induction, or a classification of **all** numerical functions represented by CC. We fix the encoding before making a comparison.

{% capture numeral_definition %}
The closed type and its Church numerals are

$$
\mathsf N:=\Pi X:\star.(X\to X)\to X\to X:\star,
\qquad
\overline n:=\lambda X:\star.
  \lambda f:X\to X.\lambda x:X.f^n(x):\mathsf N.
$$

For fixed arity $k\geq1$, a total $f:\mathbb N^k\to\mathbb N$ is **represented at $\mathsf N$** if one closed term

$$
\varnothing\vdash F:
\underbrace{\mathsf N\to\cdots\to\mathsf N}_{k\text{ input occurrences}}
\to\mathsf N
$$

satisfies, for every tuple of numerals,

$$
F\,\overline{n_1}\cdots\overline{n_k}
=_{\beta}\overline{f(n_1,\ldots,n_k)}.
$$

This is **beta** conversion with one uniform polymorphic input/output type, not arbitrary extensional equality and not a claimed built-in $\mathsf{Nat}$.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="10.1" title="A fixed polymorphic numeral convention" content=numeral_definition %}

{% capture lower_bound_corollary %}
Every System F term using its polymorphic Church numerals embeds in the $(\star,\star)$ and $(\square,\star)$ fragment of pure CC. Consequently the functions represented at that same encoding in System F are also represented in CC. In particular the primitive-recursive constructions and a non-primitive-recursive function such as Ackermann discussed in Part 3 are **lower bounds**, not an exact characterization of CC. The inclusion does not claim that CC and System F represent exactly the same numerical class.
{% endcapture %}
{% include note-statement.liquid kind="Corollary" number="10.2" title="An inclusion, not an expressiveness theorem" content=lower_bound_corollary %}

Strong normalization excludes representing an undefined output by an infinitely reducing **legal** term, but it does not alone identify which **total** computable functions have representatives. Adding primitive inductive $\mathsf{Nat}$, an eliminator, recursive definitions, or new reduction rules changes the system and requires a newly stated theorem. The bound also depends on the chosen numeral encoding and whether equality is beta or beta-eta. We intentionally give **no unsupported exact class** for pure CC.

The same restraint applies to practical systems. Pure $\lambda C$ has $\star:\square$ and four pairs; it does **not** automatically contain $\Sigma$ types, primitive equality or vector types, inductive declarations, quotient types, universe polymorphism, large eliminations, classical axioms, proof irrelevance, or general recursion. A modern proof assistant may provide some of these under distinct rules and kernels. In particular it would be false to equate this two-sort calculus with **Lean 4's** elaborator, quotient machinery, inductive types, or treatment of propositions. The cube locates dependencies; it is not a complete specification of any such implementation.

## 11. Questions {#questions}

These **advanced questions remain unanswered**. Each asks for a precise derivation, counterexample, or changed metatheoretic hypothesis rather than a recital of a definition.

- In the formation of $K=\Pi X:\star.\Pi x:X.\star$, which two product pairs occur, and why is declaring $P:K$ legitimate while declaring $P:\square$ is not? Which sort is checked at each intermediate extension?
- In Lemma 5.2, where must the context contain $P$, $X$, $x$, and $p$ respectively? Which sort premise fails if the outer $\Pi X:\star$ is formed using $(\square,\square)$ rather than $(\square,\star)$?
- When the three-binder program is applied to an **open** type $A$ and an **open** index $a:A$, which alpha-renamings might be needed before substituting into the type $P\,X\,x$? How would omitting one affect subject reduction?
- How do beta steps inside a family-valued type differ from a _propositional_ proof that two indices are equal? If a primitive identity type were added, what extra rules would be needed to relate the two without confusing definitional and propositional equality?
- Both $\mathsf{Id}$ and $\mathsf{End}$ abstract over $X:\star$. Which judgment makes one an **object** and the other a **constructor**, and why does instantiating $\mathsf{Id}$ at its own type not establish $\star:\star$?
- Which part of the strong-normalization theorem fails to apply if one adds a general recursive term constant with a new unfolding rule? Why is a proof for pure beta insufficient to justify termination after adding inductive eliminators or delta reduction?
- The inclusion of System F representatives gives a lower bound at $\mathsf N$. What additional theorem and encoding hypotheses would be required to assert an **exact** numerical class for CC, and why does normalization alone not yield that answer?
- Why is explicit type checking decidable while the same statement does not decide inhabitation of $\Pi X:\star.P\,X$ for an externally supplied family $P$? Which missing input changes the logical form of the problem?
